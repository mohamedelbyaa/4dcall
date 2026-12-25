"use client";

import { useEffect, useState } from "react";
import { useSettingsStore } from "../lib/store";
import type { Settings } from "../lib/types";
import { saveSettings } from "../services/settings";

/** What was saved, with this session's changes on top. */
export function useSaved<K extends keyof Settings>(section: K, server: Settings[K]): Settings[K] {
  return useSettingsStore((s) => s.settings[section]) ?? server;
}

/** One settings page: the values being edited, and saving or dropping them together. */
export function useSection<K extends keyof Settings>(section: K, server: Settings[K], by: string) {
  const saved = useSaved(section, server);
  const draft = useSettingsStore((s) => s.drafts[section]);
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const value = draft ?? saved;
  const dirty = draft !== undefined;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const setDraft = (next: Settings[K] | undefined) => {
    setState("idle");
    useSettingsStore.setState((s) => ({ drafts: { ...s.drafts, [section]: next } }));
  };
  return {
    value,
    saved,
    dirty,
    state,
    set: (patch: Partial<Settings[K]>) => {
      const next = { ...value, ...patch };
      // Back to what was saved: nothing left to save.
      setDraft(JSON.stringify(next) === JSON.stringify(saved) ? undefined : next);
    },
    cancel: () => setDraft(undefined),
    /** True once the server took it. */
    save: async () => {
      setState("busy");
      try {
        await saveSettings(section, value, by);
        setState("idle");
        return true;
      } catch {
        setState("failed");
        return false;
      }
    },
  };
}
export type Section<K extends keyof Settings> = ReturnType<typeof useSection<K>>;
