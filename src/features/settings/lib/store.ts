"use client";

import { create } from "zustand";
import type { SettingsSection } from "@/features/organization";
import type { LastSaved, Settings } from "./types";

interface SettingsState {
  /** Mock only: what was saved in this session. The API's own answers replace it. */
  settings: Partial<Settings>;
  saved: Partial<Record<SettingsSection, LastSaved>>;
  /** Not saved yet. Kept here so that opening another settings page doesn't lose it. */
  drafts: Partial<Settings>;
}

export const noSettingsEdits: SettingsState = { settings: {}, saved: {}, drafts: {} };

export const useSettingsStore = create<SettingsState>(() => noSettingsEdits);
