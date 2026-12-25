import { spread } from "../lib/numbers";
import type { ExportFile, ReportLibrary, SavedReport, WeeklyReport } from "../lib/types";
import {
  chatShare,
  counters,
  metric,
  overTime,
  percent,
  person,
  plain,
  points,
  queueShare,
  week,
  type Scope,
} from "./scope";

// Mock saved reports, their downloads, and the written weekly report.

const DAY = 86_400_000;
const isoDay = (t: number) => new Date(t).toISOString().slice(0, 10);

type People = Map<string, string>;
const who = (people: People, id: string) => ({ id, name: people.get(id) ?? "" });

/** Every saved report, with the people of the organization as owners. */
export function savedReports(people: People, now: number): SavedReport[] {
  const day = (ago: number) => isoDay(now - ago * DAY);
  return [
    {
      id: "weeklySummary",
      owner: who(people, "layla"),
      scope: "allChannels",
      lastRun: day(1),
      delivery: { every: "sunday", time: "08:00", format: "PDF", recipients: 4 },
    },
    {
      id: "billingHealth",
      owner: who(people, "huda-s"),
      scope: { text: "Billing" },
      lastRun: day(1),
      delivery: { every: "day", time: "07:30", format: "CSV", recipients: 2 },
    },
    {
      id: "scorecard",
      owner: who(people, "omar-q"),
      scope: { text: "Care" },
      lastRun: day(2),
      delivery: { every: "monday", time: "09:00", format: "PDF", recipients: 6 },
    },
    {
      id: "campaigns",
      owner: who(people, "yousef-h"),
      scope: "whatsapp",
      lastRun: day(5),
      delivery: null,
    },
    {
      id: "breachLog",
      owner: who(people, "layla"),
      scope: "allQueues",
      lastRun: day(1),
      delivery: { every: "day", time: "18:00", format: "CSV", recipients: 3 },
    },
  ];
}

export function exportFiles(people: People, now: number): ExportFile[] {
  const file = (
    name: string,
    saved: string,
    by: string,
    size: number,
    hoursAgo: number,
  ): ExportFile => {
    const at = now - hoursAgo * 3_600_000;
    const [base, type] = name.split(".");
    return {
      id: name,
      file: `${base}-${isoDay(at)}.${type}`,
      report: { saved },
      by: who(people, by),
      size,
      at: new Date(at).toISOString(),
      expired: hoursAgo > 7 * 24,
    };
  };
  return [
    file("exec-summary.pdf", "weeklySummary", "layla", 1_258_000, 3),
    file("sla-breaches.csv", "breachLog", "layla", 86_000, 17),
    file("billing-health.csv", "billingHealth", "huda-s", 63_500, 28),
    file("agent-scorecard.pdf", "scorecard", "omar-q", 962_000, 8 * 24),
  ];
}

export function builderData(scope: Scope): ReportLibrary["builder"] {
  const n = counters(scope);
  const channels = ["voice", ...Object.keys(chatShare)];
  const days = overTime(scope.period, [["calls", n.calls(week.calls), 1]]);
  const names = days.type === "chart" ? days.points.map((p) => p.name) : [];
  const perDay = (total: number) => {
    const body = overTime(scope.period, [["n", total, 1]]);
    return body.type === "chart"
      ? body.points.map((p) => ({ name: p.name, value: p.values.n ?? 0 }))
      : [];
  };
  const rows = <T>(list: T[], name: (item: T) => (typeof names)[number], values: number[]) =>
    list.map((item, i) => ({ name: name(item), value: values[i] }));
  const { agents, queues } = scope;
  const queueName = (q: (typeof queues)[number]) => ({ text: q.name });
  const share = queues.map((q) => queueShare[q.id] ?? 0);
  const steady = (base: number, i: number, step: number) =>
    Math.round((base - ((i * 7) % 5) * step) * 10) / 10;
  return {
    calls: {
      agent: rows(
        agents,
        person,
        spread(
          n.calls(week.answered),
          agents.map((a) => a.calls),
        ),
      ),
      queue: rows(queues, queueName, spread(n.calls(week.calls), share)),
      channel: [{ name: "voice", value: n.calls(week.calls) }],
      day: perDay(n.calls(week.calls)),
    },
    conversations: {
      agent: rows(
        agents,
        person,
        spread(
          n.chats(week.chats),
          agents.map((a) => a.chats),
        ),
      ),
      queue: rows(queues, queueName, spread(n.chats(week.chats), share)),
      channel: rows(
        Object.keys(chatShare),
        (c) => c,
        spread(n.chats(week.chats), Object.values(chatShare)),
      ),
      day: perDay(n.chats(week.chats)),
    },
    csat: {
      agent: rows(
        agents,
        person,
        agents.map((a) => a.csat),
      ),
      queue: queues.map((q, i) => ({ name: queueName(q), value: steady(4.7, i, 0.2) })),
      channel: rows(channels, (c) => c, [4.4, 4.6, 4.3, 4.1, 3.9]),
      day: names.map((name, i) => ({ name, value: steady(4.6, i, 0.1) })),
    },
    sla: {
      agent: rows(
        agents,
        person,
        agents.map((a) => a.sla),
      ),
      queue: queues.map((q, i) => ({ name: queueName(q), value: steady(96, i, 2) })),
      channel: rows(channels, (c) => c, [94, 93, 96, 71, 62]),
      day: names.map((name, i) => ({ name, value: steady(94, i, 1) })),
    },
  };
}

/** Written once a week about the whole organization. */
export function weeklyReport(scope: Scope, people: People): WeeklyReport {
  const n = counters(scope);
  return {
    period: scope.period,
    report: {
      metrics: [
        metric("calls", n.calls(week.calls), "count", percent(12.4)),
        metric("conversations", n.chats(week.chats), "count", percent(8)),
        metric("ticketsResolved", n.all(week.ticketsResolved), "count", percent(8.8)),
        metric("csat", 4.4, "rating", plain(0.2)),
        metric("slaMet", 92, "percent", points(3.1)),
        metric("missed", n.calls(week.missed), "count", percent(9.2, -1)),
      ],
      rows: [
        [
          {
            key: "weekVolume",
            body: overTime(scope.period, [
              ["calls", n.calls(week.calls), 1],
              ["chats", n.chats(week.chats), 2],
              ["tickets", n.all(week.tickets), 3],
            ]),
          },
        ],
      ],
    },
    actions: [
      { key: "addAgents", owner: who(people, "layla"), impact: "high" },
      { key: "refunds", owner: who(people, "huda-s"), impact: "high" },
      { key: "warehouse", owner: who(people, "yousef-h"), impact: "medium" },
      { key: "coachFaisal", owner: who(people, "huda-s"), impact: "medium" },
    ],
  };
}
