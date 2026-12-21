"use client";

import { create } from "zustand";
import { callerLines } from "../data/mock-data";
import { initialState, reducer, type Action } from "./machine";
import type { SoftphoneState } from "./types";

/** What the mock provider does with the next call. Demo only; the real provider decides later (D-007). */
export interface SimulatorPlan {
  outbound: "answer" | "noAnswer" | "failed";
  consult: "answer" | "noAnswer";
}

interface SoftphoneStore extends SoftphoneState {
  dispatch: (action: Action) => void;
  plan: SimulatorPlan;
  setPlan: (plan: Partial<SimulatorPlan>) => void;
}

export const useSoftphone = create<SoftphoneStore>((set) => ({
  ...initialState(callerLines[0].id),
  plan: { outbound: "answer", consult: "answer" },
  dispatch: (action) => set((store) => reducer(store, action)),
  setPlan: (plan) => set((store) => ({ plan: { ...store.plan, ...plan } })),
}));

/** Shorthand for components that only send actions. */
export const useDispatch = () => useSoftphone((s) => s.dispatch);
