"use client";

import { create } from "zustand";
import type { SupportRequest } from "./help";

/** Mock only: requests added or changed in this session, by id. */
export const useSupportStore = create<{ requests: Record<string, SupportRequest> }>(() => ({
  requests: {},
}));
