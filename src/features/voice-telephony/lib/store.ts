"use client";

import { create } from "zustand";
import { callerLines } from "../data/mock-data";
import { initialState, reducer, type Action } from "./machine";
import type { AgentStatus, BreakReason, SoftphoneState } from "./types";

/** What the mock provider does with the next call. Demo only; the real provider decides later (D-007). */
export interface SimulatorPlan {
  outbound: "answer" | "noAnswer" | "failed";
  consult: "answer" | "noAnswer";
}

interface SoftphoneStore extends SoftphoneState {
  dispatch: (action: Action) => void;
  /** When the status last changed. null = not since the page opened. */
  statusSince: number | null;
  /** Only while on a break. */
  breakReason: BreakReason | null;
  /** The agent's own choice. The call engine changes the status by itself during calls. */
  setStatus: (status: AgentStatus, reason?: BreakReason) => void;
  plan: SimulatorPlan;
  setPlan: (plan: Partial<SimulatorPlan>) => void;
}

export const useSoftphone = create<SoftphoneStore>((set) => ({
  ...initialState(callerLines[0].id),
  plan: { outbound: "answer", consult: "answer" },
  statusSince: null,
  breakReason: null,
  dispatch: (action) =>
    set((store) => {
      const next = reducer(store, action);
      return next.status === store.status
        ? next
        : { ...next, statusSince: Date.now(), breakReason: null };
    }),
  setStatus: (status, reason) =>
    set((store) => ({
      ...reducer(store, { type: "setStatus", status }),
      statusSince: Date.now(),
      breakReason: status === "break" ? (reason ?? null) : null,
    })),
  setPlan: (plan) => set((store) => ({ plan: { ...store.plan, ...plan } })),
}));

const inCall = ["incoming", "calling", "active", "consulting", "transferFailed", "acw"];

/** The call engine owns the status until the call and its after-call work are done. */
export const useStatusLocked = () => useSoftphone((s) => inCall.includes(s.view.kind));

/** Shorthand for components that only send actions. */
export const useDispatch = () => useSoftphone((s) => s.dispatch);
