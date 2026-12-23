"use client";

import { create } from "zustand";
import type { Ticket } from "./types";

/** Mock only: tickets created or changed in this browser session, lost on refresh. */
export const useTicketsStore = create<{ tickets: Record<string, Ticket> }>(() => ({
  tickets: {},
}));
