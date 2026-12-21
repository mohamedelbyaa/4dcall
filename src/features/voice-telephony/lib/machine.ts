import type {
  ActivePanel,
  AgentStatus,
  CallInfo,
  NewCallTab,
  Outcome,
  SoftphoneState,
  TransferMode,
  TransferTarget,
  View,
  Voicemail,
} from "./types";
import { secondsSince } from "./format";

/**
 * Softphone state machine. Pure: every action that needs the time carries `now`,
 * so it can be tested without timers. The provider SDK (D-007) will dispatch the
 * same actions later (incoming, answered, failed, ...); the UI only dispatches.
 */

/** Ring time before an unanswered queue call moves on and the agent goes Away (Figma: Missed toast). */
export const RING_TIMEOUT_SEC = 20;
/** Outbound ring time before "No answer". */
export const OUTBOUND_TIMEOUT_SEC = 30;
/** Max after-call work. Open question in MOD-03 §12.3; 60 s until it is decided. */
export const ACW_SECONDS = 60;
/** Hold time after which the hold note turns into a warning for the supervisor. */
export const HOLD_WARNING_SEC = 120;

export const IDLE: View = { kind: "idle" };

export function initialState(lineId: string, status: AgentStatus = "available"): SoftphoneState {
  return {
    status,
    open: false,
    view: IDLE,
    missedCount: 0,
    missedToast: null,
    reconnect: null,
    leaveWarning: false,
    audioOpen: false,
    defaultLineId: lineId,
  };
}

export type Action =
  | { type: "toggleOpen" }
  | { type: "close" }
  | { type: "setStatus"; status: AgentStatus }
  // New call card
  | { type: "openNewCall"; tab?: NewCallTab }
  | { type: "setTab"; tab: NewCallTab }
  | { type: "setQuery"; query: string }
  | { type: "pressDigit"; digit: string }
  | { type: "backspace" }
  | { type: "setLine"; lineId: string }
  | { type: "dial"; call: CallInfo; now: number }
  // Outbound results (from the provider)
  | { type: "answered"; now: number }
  | { type: "noAnswer" }
  | { type: "failed"; code: number }
  // Inbound
  | { type: "incoming"; call: CallInfo; now: number }
  | { type: "accept"; now: number }
  | { type: "decline" }
  | { type: "ringTimeout" }
  | { type: "dismissMissedToast" }
  // In call
  | { type: "toggleMute" }
  | { type: "toggleHold"; now: number }
  | { type: "setPanel"; panel: ActivePanel; now: number }
  | { type: "cancelTransfer" }
  | { type: "dtmf"; digit: string }
  | { type: "setTransferMode"; mode: TransferMode }
  | { type: "setTransferQuery"; query: string }
  | { type: "selectTransferTarget"; targetId: string }
  | { type: "startTransfer"; target: TransferTarget; now: number }
  | { type: "consultFailed" }
  | { type: "completeTransfer"; now: number }
  | { type: "cancelConsult" }
  | { type: "resumeCall" }
  | { type: "tryAnotherTarget" }
  | { type: "hangUp"; now: number }
  // After-call work
  | { type: "setOutcome"; outcome: Outcome }
  | { type: "setNote"; note: string }
  | { type: "finishAcw" }
  // Missed / voicemail
  | { type: "voicemail"; voicemail: Voicemail }
  | { type: "clearMissed" }
  // Connection + page
  | { type: "connectionLost"; of: number; now: number; retryInSec: number }
  | { type: "retryScheduled"; now: number; retryInSec: number }
  | { type: "reconnected" }
  | { type: "leaveAttempt" }
  | { type: "stayOnCall" }
  | { type: "leaveAndEnd"; now: number }
  // Audio settings
  | { type: "openAudio" }
  | { type: "closeAudio" };

type State = SoftphoneState;

/** A call is live (the agent is on the line or about to be). */
export function isInCall(view: View): boolean {
  return (
    view.kind === "calling" ||
    view.kind === "active" ||
    view.kind === "consulting" ||
    view.kind === "transferFailed"
  );
}

/** The card can be collapsed into the call button only when nothing needs the agent. */
export function canCollapse(view: View): boolean {
  return (
    view.kind === "idle" ||
    view.kind === "newCall" ||
    view.kind === "noAnswer" ||
    view.kind === "failed" ||
    view.kind === "voicemail"
  );
}

function toAcw(state: State, call: CallInfo, since: number, now: number): State {
  return {
    ...state,
    status: "acw",
    open: true,
    leaveWarning: false,
    view: {
      kind: "acw",
      call,
      durationSec: secondsSince(since, now),
      endedAt: now,
      outcome: null,
      note: "",
    },
  };
}

function active(call: CallInfo, since: number): View {
  return {
    kind: "active",
    call,
    since,
    muted: false,
    holdSince: null,
    panel: "controls",
    dtmf: "",
    transfer: { mode: "warm", targetId: null, query: "" },
  };
}

export function reducer(state: State, action: Action): State {
  const v = state.view;
  switch (action.type) {
    case "toggleOpen": {
      if (state.open && !canCollapse(v)) return state;
      if (state.open) return { ...state, open: false, view: IDLE };
      if (v.kind === "idle") return reducer({ ...state, open: true }, { type: "openNewCall" });
      return { ...state, open: true };
    }
    case "close":
      if (!canCollapse(v)) return state;
      return { ...state, open: false, view: IDLE };
    case "setStatus":
      return { ...state, status: action.status, missedToast: null };

    case "openNewCall":
      if (v.kind !== "idle" && v.kind !== "newCall") return state;
      return {
        ...state,
        open: true,
        missedCount: (action.tab ?? "recent") === "recent" ? 0 : state.missedCount,
        view: {
          kind: "newCall",
          tab: action.tab ?? "recent",
          query: "",
          lineId: v.kind === "newCall" ? v.lineId : state.defaultLineId,
        },
      };
    case "setTab":
      if (v.kind !== "newCall") return state;
      return { ...state, view: { ...v, tab: action.tab } };
    case "setQuery":
      if (v.kind !== "newCall") return state;
      return {
        ...state,
        view: {
          ...v,
          query: action.query,
          // Typing a name on Recent jumps to Contacts; digits on Keypad stay there.
          tab: action.query && v.tab === "recent" ? "contacts" : v.tab,
        },
      };
    case "pressDigit":
      if (v.kind !== "newCall" || v.query.length >= 20) return state;
      return { ...state, view: { ...v, query: v.query + action.digit } };
    case "backspace":
      if (v.kind !== "newCall") return state;
      return { ...state, view: { ...v, query: v.query.slice(0, -1) } };
    case "setLine":
      if (v.kind !== "newCall") return state;
      return { ...state, view: { ...v, lineId: action.lineId } };
    case "dial":
      if (isInCall(v) || v.kind === "incoming" || v.kind === "acw") return state;
      if (state.status === "offline") return state;
      return {
        ...state,
        open: true,
        status: "busy",
        view: { kind: "calling", call: action.call, since: action.now },
      };

    case "answered":
      if (v.kind !== "calling") return state;
      return { ...state, view: active(v.call, action.now) };
    case "noAnswer":
      if (v.kind !== "calling") return state;
      return { ...state, status: "available", view: { kind: "noAnswer", call: v.call } };
    case "failed":
      if (v.kind !== "calling") return state;
      return {
        ...state,
        status: "available",
        view: { kind: "failed", call: v.call, code: action.code },
      };

    case "incoming":
      // Queue calls only reach Available agents (MOD-03 §7) who are not busy with another call.
      if (state.status !== "available" || state.reconnect) return state;
      if (v.kind !== "idle" && v.kind !== "newCall") return state;
      return {
        ...state,
        open: true,
        view: { kind: "incoming", call: action.call, since: action.now },
      };
    case "accept":
      if (v.kind !== "incoming") return state;
      return { ...state, status: "busy", view: active(v.call, action.now) };
    case "decline":
      if (v.kind !== "incoming") return state;
      return { ...state, open: false, view: IDLE };
    case "ringTimeout":
      if (v.kind !== "incoming") return state;
      return {
        ...state,
        open: false,
        status: "away",
        view: IDLE,
        missedCount: state.missedCount + 1,
        missedToast: { queue: v.call.queue ?? "" },
      };
    case "dismissMissedToast":
      return { ...state, missedToast: null };

    case "toggleMute":
      if (v.kind !== "active") return state;
      return { ...state, view: { ...v, muted: !v.muted } };
    case "toggleHold":
      if (v.kind !== "active") return state;
      return { ...state, view: { ...v, holdSince: v.holdSince === null ? action.now : null } };
    case "setPanel":
      if (v.kind !== "active") return state;
      return {
        ...state,
        view: {
          ...v,
          panel: action.panel,
          // Choosing who to transfer to puts the customer on hold (Figma: "Customer on hold 0:20").
          holdSince: action.panel === "transfer" ? (v.holdSince ?? action.now) : v.holdSince,
        },
      };
    case "cancelTransfer":
      if (v.kind !== "active") return state;
      return {
        ...state,
        view: {
          ...v,
          panel: "controls",
          holdSince: null,
          transfer: { ...v.transfer, targetId: null, query: "" },
        },
      };
    case "dtmf":
      if (v.kind !== "active") return state;
      return { ...state, view: { ...v, dtmf: (v.dtmf + action.digit).slice(-24) } };
    case "setTransferMode":
      if (v.kind !== "active") return state;
      return { ...state, view: { ...v, transfer: { ...v.transfer, mode: action.mode } } };
    case "setTransferQuery":
      if (v.kind !== "active") return state;
      return { ...state, view: { ...v, transfer: { ...v.transfer, query: action.query } } };
    case "selectTransferTarget":
      if (v.kind !== "active") return state;
      return { ...state, view: { ...v, transfer: { ...v.transfer, targetId: action.targetId } } };
    case "startTransfer": {
      if (v.kind !== "active") return state;
      if (v.transfer.mode === "cold") return toAcw(state, v.call, v.since, action.now);
      // Warm: the customer waits on hold while the agent talks to the target first.
      return {
        ...state,
        view: {
          kind: "consulting",
          call: v.call,
          since: v.since,
          holdSince: v.holdSince ?? action.now,
          target: action.target,
          consultSince: action.now,
        },
      };
    }
    case "consultFailed":
      if (v.kind !== "consulting") return state;
      return {
        ...state,
        view: { kind: "transferFailed", call: v.call, since: v.since, target: v.target },
      };
    case "completeTransfer":
      if (v.kind !== "consulting") return state;
      return toAcw(state, v.call, v.since, action.now);
    case "cancelConsult":
    case "resumeCall":
      // Back to the customer; hold ends.
      if (v.kind !== "consulting" && v.kind !== "transferFailed") return state;
      return { ...state, view: active(v.call, v.since) };
    case "tryAnotherTarget": {
      if (v.kind !== "transferFailed") return state;
      const back = active(v.call, v.since);
      return back.kind === "active" ? { ...state, view: { ...back, panel: "transfer" } } : state;
    }
    case "hangUp":
      if (v.kind === "calling") return { ...state, status: "available", open: false, view: IDLE };
      if (v.kind === "active" || v.kind === "consulting" || v.kind === "transferFailed")
        return toAcw(state, v.call, v.since, action.now);
      return state;

    case "setOutcome":
      if (v.kind !== "acw") return state;
      return { ...state, view: { ...v, outcome: action.outcome } };
    case "setNote":
      if (v.kind !== "acw") return state;
      return { ...state, view: { ...v, note: action.note } };
    case "finishAcw":
      if (v.kind !== "acw") return state;
      return { ...state, status: "available", open: false, view: IDLE };

    case "voicemail":
      if (isInCall(v) || v.kind === "incoming" || v.kind === "acw") {
        return { ...state, missedCount: state.missedCount + 1 };
      }
      return {
        ...state,
        open: true,
        missedCount: state.missedCount + 1,
        view: { kind: "voicemail", voicemail: action.voicemail },
      };
    case "clearMissed":
      return { ...state, missedCount: 0 };

    case "connectionLost":
      return {
        ...state,
        open: true,
        reconnect: { attempt: 1, of: action.of, nextAt: action.now + action.retryInSec * 1000 },
      };
    case "retryScheduled":
      if (!state.reconnect) return state;
      if (state.reconnect.attempt >= state.reconnect.of) return state;
      return {
        ...state,
        reconnect: {
          ...state.reconnect,
          attempt: state.reconnect.attempt + 1,
          nextAt: action.now + action.retryInSec * 1000,
        },
      };
    case "reconnected":
      return { ...state, reconnect: null, open: v.kind === "idle" ? false : state.open };

    case "leaveAttempt":
      if (!isInCall(v)) return state;
      return { ...state, open: true, leaveWarning: true };
    case "stayOnCall":
      return { ...state, leaveWarning: false };
    case "leaveAndEnd":
      return reducer({ ...state, leaveWarning: false }, { type: "hangUp", now: action.now });

    case "openAudio":
      return { ...state, open: true, audioOpen: true };
    case "closeAudio":
      return { ...state, audioOpen: false };
  }
}
