/**
 * Softphone types (MOD-03 · 5.1). Mock first: the call engine is simulated until
 * the telephony provider is chosen (D-007). The view union mirrors the
 * "Softphone v2" component set in the Figma Demo file (665:3294).
 */

/** Agent states (D-009). "acw" is set by the system after a call. */
export type AgentStatus = "available" | "busy" | "away" | "break" | "offline" | "acw";

/** Why someone is on a break. The agent picks it from the avatar menu (Figma P1). */
export const breakReasons = ["lunch", "prayer", "meeting", "training", "other"] as const;
export type BreakReason = (typeof breakReasons)[number];

export type CallDirection = "inbound" | "outbound";

/** The other side of a call. `phone` is E.164 (+9665…). */
export interface Party {
  id: string;
  name?: string;
  initials: string;
  phone: string;
  vip?: boolean;
  /** Second line under the name in the contacts tab, e.g. "Mobile" or a company. */
  label?: string;
}

/** A business number the agent can call from (caller ID). */
export interface CallerLine {
  id: string;
  label: string;
  phone: string;
}

export interface CallInfo {
  id: string;
  direction: CallDirection;
  party: Party;
  /** Queue the call came through, e.g. "Support". */
  queue?: string;
  lineId: string;
  /** Seconds the caller waited in the queue before ringing. */
  waitedSec?: number;
  /** e.g. "WhatsApp 2 h ago" */
  lastActivity?: string;
  /** Open ticket for this contact, shown as a link. */
  ticketId?: string;
  recording: boolean;
  /** Language of the live transcript, e.g. "Arabic (Saudi)". */
  transcriptLanguage?: string;
}

export type RecentKind = "outgoing" | "incoming" | "missed" | "voicemail" | "internal";

export interface RecentCall {
  id: string;
  party: Party;
  kind: RecentKind;
  durationSec?: number;
  /** Display time, e.g. "10:52" or "Yesterday". */
  at: string;
  ext?: string;
}

export interface TransferTarget {
  id: string;
  name: string;
  initials: string;
  kind: "agent" | "team";
  available: boolean;
  /** Agents: open conversations. Teams: agents available. */
  count?: number;
}

export interface Voicemail {
  id: string;
  party: Party;
  queue: string;
  durationSec: number;
  at: string;
  transcript: string;
}

export interface AudioDevice {
  id: string;
  label: string;
}

export type Outcome = "resolved" | "callback" | "escalated" | "wrongNumber" | "sale";
export const OUTCOMES: Outcome[] = ["resolved", "callback", "escalated", "wrongNumber", "sale"];

export type TransferMode = "warm" | "cold";
export type NewCallTab = "recent" | "contacts" | "keypad";
export type ActivePanel = "controls" | "keypad" | "transfer";

/** What the softphone card shows. One variant per Figma state. */
export type View =
  | { kind: "idle" }
  /** `query` is the search box; on the Keypad tab the keys type into it too (Figma "New call · Keypad"). */
  | { kind: "newCall"; tab: NewCallTab; query: string; lineId: string }
  | { kind: "incoming"; call: CallInfo; since: number }
  | { kind: "calling"; call: CallInfo; since: number }
  | { kind: "noAnswer"; call: CallInfo }
  | { kind: "failed"; call: CallInfo; code: number }
  | {
      kind: "active";
      call: CallInfo;
      since: number;
      muted: boolean;
      holdSince: number | null;
      panel: ActivePanel;
      dtmf: string;
      transfer: { mode: TransferMode; targetId: string | null; query: string };
    }
  | {
      kind: "consulting";
      call: CallInfo;
      since: number;
      holdSince: number;
      target: TransferTarget;
      consultSince: number;
    }
  | { kind: "transferFailed"; call: CallInfo; since: number; target: TransferTarget }
  | {
      kind: "acw";
      call: CallInfo;
      durationSec: number;
      endedAt: number;
      outcome: Outcome | null;
      note: string;
    }
  | { kind: "voicemail"; voicemail: Voicemail };

/** The connected-call view: controls, keypad and transfer panel share it. */
export type ActiveView = Extract<View, { kind: "active" }>;

export interface Reconnect {
  attempt: number;
  of: number;
  nextAt: number;
}

export interface SoftphoneState {
  status: AgentStatus;
  /** Card above the call button is shown. */
  open: boolean;
  view: View;
  missedCount: number;
  /** "You missed a call" toast (Figma: Missed toast). */
  missedToast: { queue: string } | null;
  /** Connection to the provider dropped (Figma: Reconnecting). */
  reconnect: Reconnect | null;
  /** Agent tried to leave the page during a call (Figma: Leave during call). */
  leaveWarning: boolean;
  audioOpen: boolean;
  /** Caller ID the new-call card starts with. */
  defaultLineId: string;
}
