"use client";

import { create } from "zustand";

/**
 * What one sign-in page hands to the next, in memory only: an email never goes in the address
 * bar, and a password is never kept.
 */
export const useAuthStore = create<{
  email: string;
  /** Said above the sign-in form after joining, or after a new password. */
  notice: "joined" | "passwordSaved" | null;
}>(() => ({ email: "", notice: null }));
