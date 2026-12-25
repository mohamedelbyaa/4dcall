"use client";

import { create } from "zustand";
import type { AgentDetails, AgentDraft } from "./types";

interface AgentsState {
  /** Changed or added in this browser session, by person id. */
  details: Record<string, AgentDetails>;
  /** "Add agent" saved for later. */
  draft: AgentDraft | null;
}

export const noAgentEdits: AgentsState = { details: {}, draft: null };

/** Mock only: the session's changes, lost on refresh. The API's own answers replace it. */
export const useAgentsStore = create<AgentsState>(() => noAgentEdits);
