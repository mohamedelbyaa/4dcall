import type { Period } from "./types";
import type { Range } from "./filters";

const DAY = 86_400_000;

export const sum = (list: number[]) => list.reduce((total, n) => total + n, 0);

/**
 * Splits a whole number by weights without losing any: the parts always add up to the total,
 * so a breakdown always matches the number above it.
 */
export function spread(total: number, weights: number[]): number[] {
  const all = sum(weights);
  if (all <= 0) return weights.map(() => 0);
  const exact = weights.map((w) => (total * w) / all);
  const parts = exact.map(Math.floor);
  const order = exact
    .map((n, i) => ({ i, rest: n - parts[i] }))
    .sort((a, b) => b.rest - a.rest || a.i - b.i);
  const missing = total - sum(parts);
  for (let k = 0; k < missing; k++) parts[order[k].i] += 1;
  return parts;
}

/** The part of a whole as a percentage with one decimal. Null when there is nothing to divide. */
export const share = (part: number, whole: number) =>
  whole > 0 ? Math.round((part / whole) * 1000) / 10 : null;

const isoDay = (t: number) => new Date(t).toISOString().slice(0, 10);

/** Today's date in a time zone, as midnight UTC. */
const todayIn = (now: number, timeZone: string) =>
  Date.parse(new Intl.DateTimeFormat("en-CA", { timeZone }).format(now));

const lengths: Record<Range, number> = { "7d": 7, "4w": 28, "12w": 84 };

/** Full days only, up to yesterday. Longer periods have one point per week. */
export function periodOf(range: Range, now: number, timeZone: string): Period {
  const days = lengths[range];
  const start = todayIn(now, timeZone) - days * DAY;
  const step = range === "7d" ? 1 : 7;
  return {
    from: isoDay(start),
    to: isoDay(start + (days - 1) * DAY),
    days,
    points: Array.from({ length: days / step }, (_, i) => isoDay(start + i * step * DAY)),
    weekly: step === 7,
  };
}

/** The last complete week, Sunday to Saturday. */
export function lastWeek(now: number, timeZone: string): Period {
  const today = todayIn(now, timeZone);
  const start = today - (new Date(today).getUTCDay() + 7) * DAY;
  return {
    from: isoDay(start),
    to: isoDay(start + 6 * DAY),
    days: 7,
    points: Array.from({ length: 7 }, (_, i) => isoDay(start + i * DAY)),
    weekly: false,
  };
}

export const weekdayOf = (iso: string) => new Date(iso).getUTCDay();
