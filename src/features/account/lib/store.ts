"use client";

import { create } from "zustand";
import { withRenewal } from "./pricing";
import type { BillingAccount, BillingDocument, PlanChoice } from "./types";

interface BillingStore {
  /** The plan changed in this session. */
  plan: { current: PlanChoice; renewal: PlanChoice } | null;
  /** Receipts added in this session, newest first. */
  receipts: BillingDocument[];
}

/** Mock only: what changed in this session. */
export const useBillingStore = create<BillingStore>(() => ({ plan: null, receipts: [] }));

/** The account with this session's changes. */
export function useAccount(loaded: BillingAccount): BillingAccount {
  const { plan, receipts } = useBillingStore();
  if (!plan) return loaded;
  const [due, ...rest] = withRenewal(loaded.documents, plan.renewal);
  return { ...loaded, ...plan, documents: [due, ...receipts, ...rest] };
}
