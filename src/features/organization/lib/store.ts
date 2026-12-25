"use client";

import { create } from "zustand";
import type { AuditEntry, Department, OrgAccount, OrgProfile, Person, Team } from "./types";

interface OrgState {
  people: Record<string, Person>;
  teams: Record<string, Team>;
  departments: Record<string, Department>;
  profile: OrgProfile | null;
  account: Partial<OrgAccount>;
  audit: AuditEntry[];
}

export const noOrgEdits: OrgState = {
  people: {},
  teams: {},
  departments: {},
  profile: null,
  account: {},
  audit: [],
};

/** Mock only: the session's changes, lost on refresh. The API's own answers replace it. */
export const useOrgStore = create<OrgState>(() => noOrgEdits);
