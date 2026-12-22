"use client";

import { create } from "zustand";
import type { PhoneNumber } from "./numbers";
import type { Queue } from "./queues";

interface VoiceState {
  /** Numbers bought or changed in this browser session, by id. */
  numbers: Record<string, PhoneNumber>;
  released: string[];
  queues: Record<string, Queue>;
}

export const noVoiceEdits: VoiceState = { numbers: {}, released: [], queues: {} };

/** Mock only: the session's changes, lost on refresh. The API's own lists replace it. */
export const useVoiceStore = create<VoiceState>(() => noVoiceEdits);
