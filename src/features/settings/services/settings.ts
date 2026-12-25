import { logSettings } from "@/features/organization";
import { useSettingsStore } from "../lib/store";
import type { Settings } from "../lib/types";

// Stand-in for the settings API (writes). The real call checks the role again, validates, and
// writes the audit log itself.

export async function saveSettings<K extends keyof Settings>(
  section: K,
  value: Settings[K],
  by: string,
) {
  await new Promise((done) => setTimeout(done, 500));
  logSettings(section);
  useSettingsStore.setState((s) => ({
    settings: { ...s.settings, [section]: value },
    saved: { ...s.saved, [section]: { by, at: new Date().toISOString() } },
    drafts: { ...s.drafts, [section]: undefined },
  }));
}
