"use client";

import { create } from "zustand";
import type { Profile } from "./profile";

/** Mock only: what was saved in this session. Missing = as the server sent it. */
export const useProfileStore = create<Partial<Profile>>(() => ({}));

/** The profile with this session's changes. */
export function useProfile(loaded: Profile): Profile {
  return { ...loaded, ...useProfileStore() };
}
