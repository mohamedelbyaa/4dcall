"use client";

import { create } from "zustand";
import type { MonitorMode, StateChange } from "./live";
import type { AgentDetails, AgentDraft } from "./types";

interface AgentsState {
  /** Changed or added in this browser session, by person id. */
  details: Record<string, AgentDetails>;
  /** "Add agent" saved for later. */
  draft: AgentDraft | null;
  /** States set by a supervisor, by person id. */
  states: Record<string, StateChange>;
  /** The call this user is on as a listener. */
  monitoring: { callId: string; mode: MonitorMode; at: string } | null;
}

export const noAgentEdits: AgentsState = {
  details: {},
  draft: null,
  states: {},
  monitoring: null,
};

/** Mock only: the session's changes, lost on refresh. The API's own answers replace it. */
export const useAgentsStore = create<AgentsState>(() => noAgentEdits);
