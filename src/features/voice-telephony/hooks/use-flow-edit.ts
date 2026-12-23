"use client";

import { useEffect, useState } from "react";
import type { Flow } from "../lib/flows";
import { useVoiceStore, type FlowEdit } from "../lib/voice-store";

const MAX_STEPS_BACK = 100;

/**
 * The unsaved changes of a flow, with undo and redo. The changes live in the store, so another
 * page of the app can be opened without losing them. The way back is only kept while on the page.
 */
export function useFlowEdit(flow: Flow) {
  const edit = useVoiceStore((s) => s.flowEdits[flow.id]);
  const now: FlowEdit = edit ?? { name: flow.name, nodes: flow.draft };
  const [history, setHistory] = useState<{ past: FlowEdit[]; future: FlowEdit[]; field?: string }>({
    past: [],
    future: [],
  });

  const store = (next: FlowEdit | null) =>
    useVoiceStore.setState((s) => {
      const flowEdits = { ...s.flowEdits };
      delete flowEdits[flow.id];
      const changed =
        next &&
        (next.name !== flow.name || JSON.stringify(next.nodes) !== JSON.stringify(flow.draft));
      if (changed) flowEdits[flow.id] = next;
      return { flowEdits };
    });

  /** `field` names what is being typed in: its letters are undone together. */
  const change = (next: FlowEdit, field?: string) => {
    // Read again: the "Undo" of a message can come after other edits.
    const before = useVoiceStore.getState().flowEdits[flow.id] ?? now;
    setHistory((h) => ({
      past: field && field === h.field ? h.past : [...h.past, before].slice(-MAX_STEPS_BACK),
      future: [],
      field,
    }));
    store(next);
  };
  const { past, future } = history;
  const undo = () => {
    setHistory({ past: past.slice(0, -1), future: [now, ...future] });
    store(past[past.length - 1]);
  };
  const redo = () => {
    setHistory({ past: [...past, now], future: future.slice(1) });
    store(future[0]);
  };

  const dirty = edit !== undefined;
  // The browser asks before a reload or a closed tab.
  useEffect(() => {
    if (!dirty) return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [dirty]);

  return {
    ...now,
    dirty,
    change,
    /** After a save: what was saved is the draft now. */
    saved: () => store(null),
    undo: past.length > 0 ? undo : undefined,
    redo: future.length > 0 ? redo : undefined,
  };
}
