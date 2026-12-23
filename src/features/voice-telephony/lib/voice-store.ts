"use client";

import { create } from "zustand";
import type { Flow, FlowNode } from "./flows";
import type { PhoneNumber } from "./numbers";
import type { Queue } from "./queues";

interface VoiceState {
  /** Numbers bought or changed in this browser session, by id. */
  numbers: Record<string, PhoneNumber>;
  released: string[];
  queues: Record<string, Queue>;
  flows: Record<string, Flow>;
  /** Changes in the flow editor that aren't saved yet, by flow id. Kept here so that leaving the page doesn't lose them. */
  flowEdits: Record<string, FlowEdit>;
}

export interface FlowEdit {
  name: string;
  nodes: FlowNode[];
}

export const noVoiceEdits: VoiceState = {
  numbers: {},
  released: [],
  queues: {},
  flows: {},
  flowEdits: {},
};

/** Mock only: the session's changes, lost on refresh. The API's own lists replace it. */
export const useVoiceStore = create<VoiceState>(() => noVoiceEdits);
