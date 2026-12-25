import { auditAreas, type AuditArea, type AuditEntry } from "./types";

export const auditPeriods = ["7", "30", "all"] as const;
export type AuditPeriod = (typeof auditPeriods)[number];

/** Filter value for changes the system made by itself. */
export const SYSTEM = "system";

/** These names are the page's URL parameters. */
export interface AuditFilters {
  q: string;
  who: string | null;
  area: AuditArea | null;
  period: AuditPeriod;
}

export const actorOf = (e: AuditEntry) => e.actor?.name ?? SYSTEM;

const valueText = (value: unknown) => (typeof value === "string" ? value : "");

/** `textOf` gives the words on the screen, so a search matches what the user reads. */
export function filterAudit(
  entries: AuditEntry[],
  f: AuditFilters,
  now: number,
  textOf: (entry: AuditEntry) => string,
): AuditEntry[] {
  const text = f.q.trim().toLowerCase();
  const since = f.period === "all" ? 0 : now - Number(f.period) * 86_400_000;
  return entries
    .filter(
      (e) =>
        Date.parse(e.at) >= since &&
        (!f.who || actorOf(e) === f.who) &&
        (!f.area || e.area === f.area) &&
        `${actorOf(e)} ${e.target} ${valueText(e.note)} ${textOf(e)}`.toLowerCase().includes(text),
    )
    .sort((a, b) => b.at.localeCompare(a.at));
}

export const isArea = (v: string | null): v is AuditArea => auditAreas.some((a) => a === v);
