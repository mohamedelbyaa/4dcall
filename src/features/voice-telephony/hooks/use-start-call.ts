"use client";

import { useCallback } from "react";
import { callerLines, outboundCall } from "../data/mock-data";
import { useSoftphone } from "../lib/store";
import type { Party } from "../lib/types";

/** Who to call, as other modules know them (a Chat center contact, a ticket requester …). */
export interface CallTarget {
  name?: string;
  initials: string;
  /** E.164 */
  phone: string;
}

/**
 * Click-to-call (MOD-03 §5.3): returns a function that starts an outbound call
 * through the softphone, from the default caller line. If a call can't start
 * (agent Offline), the New call card opens with the number filled in so the
 * agent sees why.
 */
export function useStartCall() {
  const dispatch = useSoftphone((s) => s.dispatch);
  return useCallback(
    (target: CallTarget) => {
      const party: Party = { id: `p-${target.phone}`, ...target };
      const { status, defaultLineId } = useSoftphone.getState();
      if (status === "offline") {
        dispatch({ type: "openNewCall", tab: "keypad" });
        dispatch({ type: "setQuery", query: target.phone });
        return;
      }
      dispatch({
        type: "dial",
        call: outboundCall(party, defaultLineId || callerLines[0].id),
        now: Date.now(),
      });
    },
    [dispatch],
  );
}
