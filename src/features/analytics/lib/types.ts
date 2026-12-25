/** Pages of Analytics, in tab order. Also the last part of the URL. */
export const reportTabs = [
  "overview",
  "calls",
  "conversations",
  "channels",
  "tickets",
  "service-level",
  "team",
  "agents",
  "csat",
  "ai-insights",
  "reports",
  "weekly",
  "customer-stage",
] as const;
export type ReportTab = (typeof reportTabs)[number];

export const reportHref = (tab: ReportTab) =>
  tab === "overview" ? "/analytics" : `/analytics/${tab}`;

/** score = sentiment from -1 to 1, rating = stars out of 5. */
export type Unit = "count" | "percent" | "seconds" | "minutes" | "rating" | "score";

/**
 * What a row or a point is called. A plain string is a word to translate (`Analytics.names`);
 * the others are data: a queue's name, a person, a day.
 */
export type Name =
  | string
  | { text: string }
  | { person: { id: string; name: string } }
  | { weekday: number }
  | { date: string };

export type Tone = "positive" | "warning" | "negative" | "neutral";

/** Movement against the period before. `good` says which direction is good news. */
export type Note =
  | { kind: "percent" | "points" | "number"; change: number; good: 1 | -1 }
  | { kind: "time"; change: number; unit: "seconds" | "minutes" }
  | { kind: "text"; key: string; values?: Record<string, number>; tone?: Tone };

export interface Metric {
  key: string;
  value: number | null;
  unit: Unit;
  note: Note;
}

export type Cell =
  | number
  | null
  | Name
  | { badge: string; tone: Tone; values?: Record<string, number> }
  /** For a column that mixes units. */
  | { value: number; unit: Unit; signed?: boolean };

export interface TableColumn {
  key: string;
  /** Missing = a name, a word or a badge. */
  unit?: Unit;
}

export interface TableRow {
  id: string;
  href?: string;
  /** Pressing the row filters every report to this channel. */
  channel?: string;
  cells: Record<string, Cell>;
}

export type BarTone = "good" | "context" | "bad";

export type Body =
  | {
      type: "chart";
      kind: "columns" | "lines";
      unit: Unit;
      series: { key: string; color: 1 | 2 | 3 | 4 | "context" }[];
      points: { name: Name; values: Record<string, number | null> }[];
      stacked?: boolean;
      domain?: [number, number];
      target?: number;
    }
  | {
      type: "bars";
      unit: Unit;
      rows: { name: Name; value: number; tone?: BarTone }[];
      max?: number;
    }
  | { type: "split"; unit: Unit; rows: { name: Name; value: number }[] }
  | {
      type: "heat";
      unit: Unit;
      tone: "good" | "bad";
      rows: Name[];
      columns: Name[];
      /** By row, then column. Null = not possible or not measured. */
      values: (number | null)[][];
    }
  | { type: "goal"; value: number; target: number; rows: { name: Name; value: number }[] }
  | { type: "table"; columns: TableColumn[]; rows: TableRow[] }
  | { type: "ranking"; unit: Unit; rows: { person: { id: string; name: string }; value: number }[] }
  | { type: "stages"; rows: { name: string; value: number }[] }
  | { type: "insights"; keys: string[] }
  | { type: "stack"; parts: Body[]; note?: string };

export interface ReportCard {
  /** `Analytics.cards.<key>` has the title and the line under it. */
  key: string;
  body: Body;
  /** For the line under the title. */
  values?: Record<string, number>;
  link?: { href: string; key: string };
}

export interface Report {
  metrics: Metric[];
  /** Cards side by side, row by row. */
  rows: ReportCard[][];
}

export interface Period {
  /** First and last day, "2026-11-01". */
  from: string;
  to: string;
  days: number;
  /** First day of every point on a chart. */
  points: string[];
  weekly: boolean;
}

export interface SavedReport {
  id: string;
  owner: { id: string; name: string };
  scope: Name;
  lastRun: string;
  delivery: {
    every: "day" | "sunday" | "monday";
    time: string;
    format: "PDF" | "CSV";
    recipients: number;
  } | null;
}

export interface ExportFile {
  id: string;
  file: string;
  /** A saved report, or the page it was exported from. */
  report: { saved: string } | { tab: ReportTab };
  by: { id: string; name: string };
  /** Bytes. */
  size: number;
  at: string;
  expired: boolean;
}

export const builderMetrics = ["calls", "conversations", "csat", "sla"] as const;
export type BuilderMetric = (typeof builderMetrics)[number];
export const builderGroups = ["agent", "queue", "channel", "day"] as const;
export type BuilderGroup = (typeof builderGroups)[number];

export interface ReportLibrary {
  saved: SavedReport[];
  exports: ExportFile[];
  builder: Record<BuilderMetric, Record<BuilderGroup, { name: Name; value: number }[]>>;
}

export interface WeeklyReport {
  period: Period;
  report: Report;
  actions: { key: string; owner: { id: string; name: string }; impact: "high" | "medium" }[];
}

export interface AnalyticsPageData {
  viewer: { id: string; name: string };
  timeZone: string;
  now: number;
  period: Period;
  /** Set for a Supervisor: every number covers this team only. */
  team: string | null;
  queues: { id: string; name: string }[];
  /** Null = nothing happened in this period with these filters. */
  content:
    | { tab: "reports"; library: ReportLibrary }
    | { tab: "weekly"; weekly: WeeklyReport | null }
    | { tab: Exclude<ReportTab, "reports" | "weekly">; report: Report | null };
}

export type AnalyticsData = { access: "none" } | ({ access: "view" } & AnalyticsPageData);
