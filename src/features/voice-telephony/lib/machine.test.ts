import { describe, expect, it } from "vitest";
import { incomingCall, outboundCall, parties, transferTargets, voicemail } from "../data/mock-data";
import { canCollapse, initialState, reducer, type Action } from "./machine";
import type { SoftphoneState } from "./types";

const T0 = 1_000_000;
const run = (state: SoftphoneState, ...actions: Action[]) => actions.reduce(reducer, state);
const start = () => initialState("main");

describe("softphone: call button and new call card", () => {
  it("opens the new call card on Recent and clears the missed badge", () => {
    const s = run({ ...start(), missedCount: 2 }, { type: "toggleOpen" });
    expect(s.open).toBe(true);
    expect(s.view).toMatchObject({ kind: "newCall", tab: "recent", lineId: "main" });
    expect(s.missedCount).toBe(0);
  });

  it("typing a name jumps from Recent to Contacts", () => {
    const s = run(start(), { type: "toggleOpen" }, { type: "setQuery", query: "moh" });
    expect(s.view).toMatchObject({ kind: "newCall", tab: "contacts", query: "moh" });
  });

  it("keypad types into the search box and deletes", () => {
    const s = run(
      start(),
      { type: "openNewCall", tab: "keypad" },
      { type: "pressDigit", digit: "0" },
      { type: "pressDigit", digit: "5" },
      { type: "backspace" },
    );
    expect(s.view).toMatchObject({ kind: "newCall", tab: "keypad", query: "0" });
  });

  it("closes back to the call button", () => {
    const s = run(start(), { type: "toggleOpen" }, { type: "toggleOpen" });
    expect(s.open).toBe(false);
    expect(s.view.kind).toBe("idle");
  });
});

describe("softphone: outbound", () => {
  const call = outboundCall(parties.mohammed, "main");

  it("calling → answered → active, agent Busy", () => {
    const s = run(start(), { type: "dial", call, now: T0 }, { type: "answered", now: T0 + 7000 });
    expect(s.status).toBe("busy");
    expect(s.view).toMatchObject({
      kind: "active",
      since: T0 + 7000,
      muted: false,
      holdSince: null,
    });
  });

  it("no answer and failed calls put the agent back to Available", () => {
    expect(run(start(), { type: "dial", call, now: T0 }, { type: "noAnswer" })).toMatchObject({
      status: "available",
      view: { kind: "noAnswer" },
    });
    expect(
      run(start(), { type: "dial", call, now: T0 }, { type: "failed", code: 503 }),
    ).toMatchObject({
      status: "available",
      view: { kind: "failed", code: 503 },
    });
  });

  it("an Offline agent cannot dial", () => {
    const s = run({ ...start(), status: "offline" }, { type: "dial", call, now: T0 });
    expect(s.view.kind).toBe("idle");
  });
});

describe("softphone: inbound", () => {
  it("rings only when Available", () => {
    expect(run(start(), { type: "incoming", call: incomingCall, now: T0 }).view.kind).toBe(
      "incoming",
    );
    const busy = { ...start(), status: "break" as const };
    expect(run(busy, { type: "incoming", call: incomingCall, now: T0 }).view.kind).toBe("idle");
  });

  it("missed ring sets Away, counts a missed call and shows the toast", () => {
    const s = run(
      start(),
      { type: "incoming", call: incomingCall, now: T0 },
      { type: "ringTimeout" },
    );
    expect(s).toMatchObject({ status: "away", missedCount: 1, missedToast: { queue: "Support" } });
    expect(run(s, { type: "setStatus", status: "available" }).missedToast).toBeNull();
  });

  it("accept → hold → resume → hang up → after-call work with duration", () => {
    let s = run(
      start(),
      { type: "incoming", call: incomingCall, now: T0 },
      { type: "accept", now: T0 },
    );
    s = run(s, { type: "toggleHold", now: T0 + 1000 });
    expect(s.view).toMatchObject({ kind: "active", holdSince: T0 + 1000 });
    s = run(s, { type: "toggleHold", now: T0 + 2000 }, { type: "hangUp", now: T0 + 302_000 });
    expect(s.status).toBe("acw");
    expect(s.view).toMatchObject({ kind: "acw", durationSec: 302, outcome: null });
    expect(canCollapse(s.view)).toBe(false);
    s = run(s, { type: "setOutcome", outcome: "resolved" }, { type: "finishAcw" });
    expect(s).toMatchObject({ status: "available", open: false, view: { kind: "idle" } });
  });
});

describe("softphone: transfer", () => {
  const omar = transferTargets[0];
  const inCall = () =>
    run(start(), { type: "incoming", call: incomingCall, now: T0 }, { type: "accept", now: T0 });

  it("warm transfer puts the customer on hold while consulting, then completes", () => {
    let s = run(inCall(), { type: "setPanel", panel: "transfer", now: T0 + 3000 });
    expect(s.view).toMatchObject({ kind: "active", panel: "transfer", holdSince: T0 + 3000 });
    expect(run(s, { type: "cancelTransfer" }).view).toMatchObject({
      panel: "controls",
      holdSince: null,
    });
    s = run(s, { type: "startTransfer", target: omar, now: T0 + 5000 });
    expect(s.view).toMatchObject({
      kind: "consulting",
      holdSince: T0 + 3000,
      consultSince: T0 + 5000,
    });
    s = run(s, { type: "completeTransfer", now: T0 + 60_000 });
    expect(s.view).toMatchObject({ kind: "acw", durationSec: 60 });
  });

  it("cold transfer ends the agent's part right away", () => {
    const s = run(
      inCall(),
      { type: "setTransferMode", mode: "cold" },
      { type: "startTransfer", target: omar, now: T0 + 10_000 },
    );
    expect(s.view.kind).toBe("acw");
  });

  it("failed transfer: back with the customer or pick someone else", () => {
    const failed = run(
      inCall(),
      { type: "startTransfer", target: omar, now: T0 },
      { type: "consultFailed" },
    );
    expect(failed.view.kind).toBe("transferFailed");
    expect(run(failed, { type: "resumeCall" }).view).toMatchObject({
      kind: "active",
      holdSince: null,
      since: T0,
    });
    expect(run(failed, { type: "tryAnotherTarget" }).view).toMatchObject({
      kind: "active",
      panel: "transfer",
    });
  });
});

describe("softphone: interruptions", () => {
  it("voicemail opens the card when idle and only counts during a call", () => {
    expect(run(start(), { type: "voicemail", voicemail }).view.kind).toBe("voicemail");
    const busy = run(
      start(),
      { type: "incoming", call: incomingCall, now: T0 },
      { type: "accept", now: T0 },
    );
    const s = run(busy, { type: "voicemail", voicemail });
    expect(s.view.kind).toBe("active");
    expect(s.missedCount).toBe(1);
  });

  it("no calls are offered while reconnecting", () => {
    let s = run(start(), { type: "connectionLost", of: 5, now: T0, retryInSec: 4 });
    s = run(s, { type: "retryScheduled", now: T0 + 4000, retryInSec: 4 });
    expect(s.reconnect).toMatchObject({ attempt: 2, of: 5 });
    expect(run(s, { type: "incoming", call: incomingCall, now: T0 }).view.kind).toBe("idle");
    expect(run(s, { type: "reconnected" }).reconnect).toBeNull();
  });

  it("leaving the page during a call warns first, then ends the call", () => {
    const busy = run(
      start(),
      { type: "incoming", call: incomingCall, now: T0 },
      { type: "accept", now: T0 },
    );
    const warned = run(busy, { type: "leaveAttempt" });
    expect(warned.leaveWarning).toBe(true);
    expect(run(warned, { type: "stayOnCall" }).view.kind).toBe("active");
    expect(run(warned, { type: "leaveAndEnd", now: T0 + 1000 }).view.kind).toBe("acw");
    expect(run(start(), { type: "leaveAttempt" }).leaveWarning).toBe(false);
  });
});
