import type { ReportChannel } from "../lib/filters";
import { spread, sum, weekdayOf } from "../lib/numbers";
import type { Body, Metric, Name, Note, Period, ReportCard, Unit } from "../lib/types";

// Mock numbers of one week in the Demo file. Everything a report counts comes from here, so the
// same thing has the same number on every page, and parts add up to their total.

export const week = {
  calls: 2340,
  answered: 1842,
  missed: 186,
  voicemail: 174,
  abandoned: 138,
  chats: 1248,
  resolved: 1186,
  tickets: 486,
  ticketsResolved: 441,
};

export const chatShare: Partial<Record<ReportChannel, number>> = {
  whatsapp: 742,
  webchat: 268,
  instagram: 124,
  email: 114,
};

/** Part of the work each queue takes. */
export const queueShare: Record<string, number> = {
  "support-ar": 31,
  billing: 21,
  "sales-voice": 15,
  "support-en": 13,
  "sales-whatsapp": 8,
  "web-chat": 7,
  "key-accounts": 5,
};

export interface AgentSeed {
  id: string;
  calls: number;
  chats: number;
  chatsResolved: number;
  tickets: number;
  csat: number;
  /** Seconds. */
  handle: number;
  firstReply: number;
  /** Minutes. */
  resolution: number;
  sla: number;
  busy: number;
}

const agent = (
  id: string,
  calls: number,
  chats: number,
  chatsResolved: number,
  tickets: number,
  csat: number,
  handle: number,
  firstReply: number,
  resolution: number,
  sla: number,
  busy: number,
): AgentSeed => ({
  id: `ag-${id}`,
  calls,
  chats,
  chatsResolved,
  tickets,
  csat,
  handle,
  firstReply,
  resolution,
  sla,
  busy,
});

export const agentSeeds: AgentSeed[] = [
  agent("nora", 412, 248, 236, 68, 4.8, 302, 62, 171, 96, 78),
  agent("ahmed", 388, 231, 219, 61, 4.6, 281, 41, 192, 95, 74),
  agent("reem", 366, 312, 298, 44, 4.5, 318, 108, 138, 93, 81),
  agent("khalid", 298, 186, 171, 92, 4.1, 444, 204, 302, 84, 69),
  agent("faisal", 241, 141, 128, 56, 3.9, 486, 246, 378, 79, 58),
  agent("sara", 137, 130, 124, 39, 4.4, 344, 131, 205, 91, 63),
  agent("salma", 226, 118, 113, 58, 4.7, 352, 96, 214, 94, 76),
  agent("majed", 254, 164, 157, 31, 4.5, 298, 74, 156, 95, 72),
  agent("yousef", 208, 97, 92, 63, 4.4, 402, 118, 246, 90, 67),
];

export interface ScopedAgent extends AgentSeed {
  name: string;
  team: string | null;
}

/** What the viewer may see, after the filters. */
export interface Scope {
  period: Period;
  channel: ReportChannel | null;
  queues: { id: string; name: string }[];
  agents: ScopedAgent[];
  /** Active agents in reach, with or without work this week. */
  headcount: number;
  /** No filter, and the whole organization: written summaries are only true then. */
  whole: boolean;
}

const RANGE_FACTOR: Record<number, number> = { 7: 1, 28: 3.86, 84: 11.2 };

export function counters(scope: Scope) {
  const { channel, queues, period } = scope;
  const queuePart = sum(queues.map((q) => queueShare[q.id] ?? 0)) / sum(Object.values(queueShare));
  const factor = queuePart * (RANGE_FACTOR[period.days] ?? 1);
  const callPart = !channel || channel === "voice" ? 1 : 0;
  const chatPart = !channel ? 1 : (chatShare[channel] ?? 0) / week.chats;
  const allPart = (callPart * week.calls + chatPart * week.chats) / (week.calls + week.chats);
  return {
    calls: (n: number) => Math.round(n * factor * callPart),
    chats: (n: number) => Math.round(n * factor * chatPart),
    /** Calls and conversations together, and what follows from both (tickets, CSAT, contacts). */
    all: (n: number) => Math.round(n * factor * allPart),
  };
}
export type Counters = ReturnType<typeof counters>;

// Metrics.

export const metric = (key: string, value: number | null, unit: Unit, note: Note): Metric => ({
  key,
  value,
  unit,
  note,
});
export const percent = (change: number, good: 1 | -1 = 1): Note => ({
  kind: "percent",
  change,
  good,
});
export const points = (change: number, good: 1 | -1 = 1): Note => ({
  kind: "points",
  change,
  good,
});
export const plain = (change: number, good: 1 | -1 = 1): Note => ({
  kind: "number",
  change,
  good,
});
/** Longer is worse for every time we report. */
export const time = (change: number, unit: "seconds" | "minutes" = "seconds"): Note => ({
  kind: "time",
  change,
  unit,
});
export const text = (
  key: string,
  values?: Record<string, number>,
  tone?: "positive" | "warning" | "negative" | "neutral",
): Note => ({ kind: "text", key, values, tone });

// Shapes over time.

/** Sunday to Saturday. */
const BUSY_DAYS = [14, 18, 17, 21, 19, 6, 5];
/** 08:00 to 19:00. */
const BUSY_HOURS = [4, 8, 11, 12, 10, 7, 8, 9, 10, 9, 7, 5];
export const hours: Name[] = BUSY_HOURS.map((_, i) => ({ text: String(i + 8) }));
const WOBBLE = [-0.6, 0.4, 0.8, -1, 0.5, -0.3, 0.2, 0.9, -0.7, 0.1, 0.3, -0.6];

const dayWeights = (period: Period, tilt = 0) =>
  period.points.map((iso, i) =>
    period.weekly
      ? 100 + WOBBLE[i % WOBBLE.length] * 14 + i * 1.5
      : BUSY_DAYS[weekdayOf(iso)] + WOBBLE[(weekdayOf(iso) + 4 + tilt) % WOBBLE.length] * 1.5,
  );

const pointName = (period: Period, iso: string): Name =>
  period.weekly ? { date: iso } : { weekday: weekdayOf(iso) };

type SeriesTotals = [key: string, total: number, color: 1 | 2 | 3 | 4 | "context"][];

/** Totals of a period, cut into its days or weeks. */
export function overTime(
  period: Period,
  totals: SeriesTotals,
  options: { kind?: "columns" | "lines"; stacked?: boolean } = {},
): Body {
  const parts = totals.map(([, total], i) => spread(total, dayWeights(period, i)));
  return {
    type: "chart",
    kind: options.kind ?? "columns",
    unit: "count",
    stacked: options.stacked,
    series: totals.map(([key, , color]) => ({ key, color })),
    points: period.points.map((iso, i) => ({
      name: pointName(period, iso),
      values: Object.fromEntries(totals.map(([key], s) => [key, parts[s][i]])),
    })),
  };
}

/** A rate around its average. */
export function rateOverTime(
  period: Period,
  key: string,
  average: number,
  swing: number,
  options: { unit: Unit; domain: [number, number]; target?: number },
): Body {
  const digits = options.unit === "rating" ? 10 : 1;
  return {
    type: "chart",
    kind: "lines",
    series: [{ key, color: 1 }],
    points: period.points.map((iso, i) => ({
      name: pointName(period, iso),
      values: {
        [key]: Math.round((average + WOBBLE[i % WOBBLE.length] * swing) * digits) / digits,
      },
    })),
    ...options,
  };
}

export const weekdays: Name[] = BUSY_DAYS.map((_, i) => ({ weekday: i }));

/** A total over the hours of the week. `late` moves the weight to the afternoon. */
export function byHour(total: number, tone: "good" | "bad" = "good", late = 0): Body {
  const weights = BUSY_DAYS.flatMap((d, y) =>
    BUSY_HOURS.map(
      (h, x) => d * h * (1 + WOBBLE[(x + y * 5) % WOBBLE.length] * 0.25) * (1 + late * x),
    ),
  );
  const cells = spread(total, weights);
  return {
    type: "heat",
    unit: "count",
    tone,
    rows: weekdays,
    columns: hours,
    values: BUSY_DAYS.map((_, y) =>
      cells.slice(y * BUSY_HOURS.length, (y + 1) * BUSY_HOURS.length),
    ),
  };
}

/** How busy each agent is, hour by hour, around the agent's own average. */
export function busyHours(agents: ScopedAgent[]): Body {
  const mean = sum(BUSY_HOURS) / BUSY_HOURS.length;
  return {
    type: "heat",
    unit: "percent",
    tone: "good",
    rows: agents.map(person),
    columns: hours,
    values: agents.map((a, y) =>
      BUSY_HOURS.map((h, x) =>
        Math.max(
          0,
          Math.min(
            100,
            Math.round(a.busy + (h - mean) * 3.2 + WOBBLE[(x + y * 3) % WOBBLE.length] * 9),
          ),
        ),
      ),
    ),
  };
}

export const person = (a: {
  id: string;
  name: string;
}): { person: { id: string; name: string } } => ({
  person: { id: a.id, name: a.name },
});

export const card = (
  key: string,
  body: Body,
  extra: Omit<ReportCard, "key" | "body"> = {},
): ReportCard => ({ key, body, ...extra });

/** Named counts that add up to `total`. */
export const partsOf = (total: number, rows: [name: Name, weight: number][]) => {
  const values = spread(
    total,
    rows.map(([, w]) => w),
  );
  return rows.map(([name], i) => ({ name, value: values[i] }));
};

/** Columns with names instead of days. */
export const namedColumns = (
  key: string,
  rows: { name: Name; value: number }[],
  unit: Unit = "count",
): Body => ({
  type: "chart",
  kind: "columns",
  unit,
  series: [{ key, color: 1 }],
  points: rows.map((r) => ({ name: r.name, values: { [key]: r.value } })),
});
