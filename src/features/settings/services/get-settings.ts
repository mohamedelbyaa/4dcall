import { getTeams, getViewer, type OrgViewer } from "@/features/organization";
import { getQueues } from "@/features/voice-telephony";
import { lastSaved, settings } from "../data/mock-data";
import { visibleSections } from "../lib/settings";
import type { Settings, SettingsData } from "../lib/types";

// Stand-in for the settings API (reads). It runs on the server and returns only the pages this user
// may open.

export async function getSettings(as?: OrgViewer): Promise<SettingsData> {
  const viewer = as ?? (await getViewer());
  const sections = visibleSections(viewer, settings.tags);
  if (sections.length === 0) return { access: "none" };
  const [teams, queues] = await Promise.all([getTeams(viewer), getQueues()]);
  const allowed = <T>(all: Record<string, T>) =>
    Object.fromEntries(Object.entries(all).filter(([key]) => sections.some((s) => s === key)));
  return {
    access: viewer.role === "supervisor" ? "some" : "manage",
    viewer,
    timeZone: "Asia/Riyadh",
    now: Date.now(),
    sections,
    settings: allowed(settings as unknown as Record<string, unknown>) as Partial<Settings>,
    saved: allowed(lastSaved),
    teams: teams.access === "none" ? [] : teams.teams.map((t) => t.name),
    queues: queues.access === "none" ? 0 : queues.queues.length,
    flows: 3,
  };
}
