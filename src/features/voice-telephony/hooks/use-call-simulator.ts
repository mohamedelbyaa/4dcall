"use client";

import { useEffect } from "react";
import { ACW_SECONDS, OUTBOUND_TIMEOUT_SEC, RING_TIMEOUT_SEC, isInCall } from "../lib/machine";
import { useSoftphone } from "../lib/store";

/** Seconds the mock callee takes to pick up. */
const ANSWER_AFTER_SEC = 4;
/** Seconds the mock provider takes between reconnect attempts. */
export const RETRY_EVERY_SEC = 4;
/** Attempt that succeeds in the mock. */
const RECONNECT_ON_ATTEMPT = 3;

/**
 * Mock telephony provider. Plays the provider's part with timers: rings time out,
 * the callee answers, ACW runs out, the connection comes back. Replaced by the
 * provider SDK's events later (D-007); the actions stay the same.
 */
export function useCallSimulator() {
  const view = useSoftphone((s) => s.view);
  const reconnect = useSoftphone((s) => s.reconnect);
  const plan = useSoftphone((s) => s.plan);
  const dispatch = useSoftphone((s) => s.dispatch);
  const inCall = isInCall(view);

  // Outbound: answer, no answer or failure.
  const callingSince = view.kind === "calling" ? view.since : null;
  useEffect(() => {
    if (callingSince === null) return;
    const delay =
      plan.outbound === "answer"
        ? ANSWER_AFTER_SEC
        : plan.outbound === "failed"
          ? 3
          : OUTBOUND_TIMEOUT_SEC;
    const id = window.setTimeout(() => {
      if (plan.outbound === "answer") dispatch({ type: "answered", now: Date.now() });
      else if (plan.outbound === "failed") dispatch({ type: "failed", code: 503 });
      else dispatch({ type: "noAnswer" });
    }, delay * 1000);
    return () => window.clearTimeout(id);
  }, [callingSince, plan.outbound, dispatch]);

  // Inbound ring timeout → missed, agent set to Away.
  const ringingSince = view.kind === "incoming" ? view.since : null;
  useEffect(() => {
    if (ringingSince === null) return;
    const left = RING_TIMEOUT_SEC * 1000 - (Date.now() - ringingSince);
    const id = window.setTimeout(() => dispatch({ type: "ringTimeout" }), Math.max(0, left));
    return () => window.clearTimeout(id);
  }, [ringingSince, dispatch]);

  // Warm transfer: the target doesn't pick up.
  const consultSince = view.kind === "consulting" ? view.consultSince : null;
  useEffect(() => {
    if (consultSince === null || plan.consult === "answer") return;
    const id = window.setTimeout(() => dispatch({ type: "consultFailed" }), 6000);
    return () => window.clearTimeout(id);
  }, [consultSince, plan.consult, dispatch]);

  // After-call work runs out → back to Available.
  const acwEnded = view.kind === "acw" ? view.endedAt : null;
  useEffect(() => {
    if (acwEnded === null) return;
    const left = ACW_SECONDS * 1000 - (Date.now() - acwEnded);
    const id = window.setTimeout(() => dispatch({ type: "finishAcw" }), Math.max(0, left));
    return () => window.clearTimeout(id);
  }, [acwEnded, dispatch]);

  // Reconnect attempts.
  useEffect(() => {
    if (!reconnect) return;
    const id = window.setTimeout(
      () => {
        if (reconnect.attempt + 1 >= RECONNECT_ON_ATTEMPT || reconnect.attempt >= reconnect.of)
          dispatch({ type: "reconnected" });
        else dispatch({ type: "retryScheduled", now: Date.now(), retryInSec: RETRY_EVERY_SEC });
      },
      Math.max(0, reconnect.nextAt - Date.now()),
    );
    return () => window.clearTimeout(id);
  }, [reconnect, dispatch]);

  // Closing the tab during a call: the browser asks first (MOD-03 §9), and the
  // softphone shows the "Leave 4DCall?" card when the agent stays.
  useEffect(() => {
    if (!inCall) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      dispatch({ type: "leaveAttempt" });
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [inCall, dispatch]);
}
