"use client";

import { useMemo } from "react";
import { withSaved } from "@/lib/list";
import { useOrgStore } from "../lib/store";
import type { AuditEntry, Department, OrgAccount, OrgProfile, Person, Team } from "../lib/types";

// The server's answers with this session's changes. With the real API these hooks go away.

export function useStoredPeople(server: Person[]): Person[] {
  const saved = useOrgStore((s) => s.people);
  return useMemo(() => withSaved(server, saved), [server, saved]);
}

export function useStoredTeams(server: Team[]): Team[] {
  const saved = useOrgStore((s) => s.teams);
  return useMemo(() => withSaved(server, saved), [server, saved]);
}

export function useStoredDepartments(server: Department[]): Department[] {
  const saved = useOrgStore((s) => s.departments);
  return useMemo(() => withSaved(server, saved), [server, saved]);
}

export function useStoredAudit(server: AuditEntry[]): AuditEntry[] {
  const added = useOrgStore((s) => s.audit);
  return useMemo(() => [...added, ...server], [added, server]);
}

export const useStoredProfile = (server: OrgProfile) => useOrgStore((s) => s.profile) ?? server;

export function useStoredAccount(server: OrgAccount): OrgAccount {
  const patch = useOrgStore((s) => s.account);
  return useMemo(() => ({ ...server, ...patch }), [server, patch]);
}
