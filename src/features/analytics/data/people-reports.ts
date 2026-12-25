import { spread, sum, share } from "../lib/numbers";
import type { Report } from "../lib/types";
import {
  busyHours,
  byHour,
  card,
  counters,
  metric,
  namedColumns,
  overTime,
  partsOf,
  percent,
  person,
  plain,
  points,
  rateOverTime,
  text,
  time,
  week,
  type Scope,
  type ScopedAgent,
} from "./scope";
import { trendBadge } from "./work-reports";

// Mock reports about people: the team, each agent, customers and what they say.

/** What each agent handled, adding up to the totals of the period. */
function workOf(scope: Scope) {
  const n = counters(scope);
  const cut = (total: number, pick: (a: ScopedAgent) => number) =>
    spread(total, scope.agents.map(pick));
  return {
    calls: cut(n.calls(week.answered), (a) => a.calls),
    chats: cut(n.chats(week.chats), (a) => a.chats),
    tickets: cut(n.all(week.tickets), (a) => a.tickets),
  };
}

const mean = (list: number[]) => (list.length ? sum(list) / list.length : 0);
const round1 = (x: number) => Math.round(x * 10) / 10;
function median(list: number[]) {
  const sorted = [...list].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function team(scope: Scope): Report | null {
  if (!scope.agents.length) return null;
  const n = counters(scope);
  const work = workOf(scope);
  const teams = [...new Set(scope.agents.map((a) => a.team))];
  return {
    metrics: [
      metric("members", scope.headcount, "count", plain(2)),
      metric("handled", n.all(week.calls + week.chats), "count", percent(9.6)),
      metric("csat", round1(mean(scope.agents.map((a) => a.csat))), "rating", plain(0.2)),
      metric(
        "handleTime",
        Math.round(mean(scope.agents.map((a) => a.handle))),
        "seconds",
        time(-22),
      ),
      metric("busy", Math.round(mean(scope.agents.map((a) => a.busy))), "percent", points(4)),
      metric("gaps", 3, "count", plain(1, -1)),
    ],
    rows: [
      [
        card(
          "teamVolume",
          overTime(scope.period, [
            ["calls", sum(work.calls), 1],
            ["chats", sum(work.chats), 2],
            ["tickets", sum(work.tickets), 3],
          ]),
        ),
        card("csatByTeam", {
          type: "bars",
          unit: "rating",
          max: 5,
          rows: teams
            .map((name) => ({
              name: { text: name ?? "" },
              value: round1(mean(scope.agents.filter((a) => a.team === name).map((a) => a.csat))),
            }))
            .sort((a, b) => b.value - a.value),
        }),
      ],
      [
        card("busyHours", busyHours(scope.agents)),
        card("workSplit", {
          type: "split",
          unit: "percent",
          rows: [
            { name: "onCall", value: 47 },
            { name: "chats", value: 32 },
            { name: "tickets", value: 13 },
            { name: "afterCall", value: 8 },
          ],
        }),
      ],
      [
        card("perMember", {
          type: "table",
          columns: [
            { key: "member" },
            { key: "team" },
            { key: "calls", unit: "count" },
            { key: "chats", unit: "count" },
            { key: "tickets", unit: "count" },
            { key: "csat", unit: "rating" },
            { key: "handleTime", unit: "seconds" },
            { key: "busy", unit: "percent" },
          ],
          rows: scope.agents.map((a, i) => ({
            id: a.id,
            href: `/agents/${a.id}`,
            cells: {
              member: person(a),
              team: a.team ? { text: a.team } : null,
              calls: work.calls[i],
              chats: work.chats[i],
              tickets: work.tickets[i],
              csat: a.csat,
              handleTime: a.handle,
              busy: a.busy,
            },
          })),
        }),
      ],
    ],
  };
}

const CSAT_TARGET = 4.5;

export function agents(scope: Scope): Report | null {
  const list = scope.agents;
  if (!list.length) return null;
  const work = workOf(scope);
  const ranked = (value: (a: ScopedAgent, i: number) => number, best: 1 | -1) =>
    list
      .map((a, i) => ({ ...person(a), value: value(a, i) }))
      .sort((a, b) => (b.value - a.value) * best)
      .slice(0, 4);
  return {
    metrics: [
      metric("active", list.length, "count", text("ofMembers", { count: scope.headcount })),
      metric("csat", round1(mean(list.map((a) => a.csat))), "rating", plain(0.2)),
      metric("handleTime", Math.round(mean(list.map((a) => a.handle))), "seconds", time(-22)),
      metric("firstReply", Math.round(mean(list.map((a) => a.firstReply))), "seconds", time(8)),
      metric(
        "busy",
        Math.round(mean(list.map((a) => a.busy))),
        "percent",
        text("target", { target: 75 }),
      ),
      metric("slaMet", Math.round(mean(list.map((a) => a.sla))), "percent", points(3)),
    ],
    rows: [
      [
        card("topCsat", { type: "ranking", unit: "rating", rows: ranked((a) => a.csat, 1) }),
        card("fastest", {
          type: "ranking",
          unit: "seconds",
          rows: ranked((a) => a.firstReply, -1),
        }),
        card("mostHandled", {
          type: "ranking",
          unit: "count",
          rows: ranked((_, i) => work.calls[i] + work.chats[i] + work.tickets[i], 1),
        }),
      ],
      [
        card("breakdown", {
          type: "table",
          columns: [
            { key: "agent" },
            { key: "team" },
            { key: "calls", unit: "count" },
            { key: "conversations", unit: "count" },
            { key: "tickets", unit: "count" },
            { key: "csat", unit: "rating" },
            { key: "handleTime", unit: "seconds" },
            { key: "firstReply", unit: "seconds" },
            { key: "sla", unit: "percent" },
            { key: "busy", unit: "percent" },
          ],
          rows: list.map((a, i) => ({
            id: a.id,
            href: `/agents/${a.id}`,
            cells: {
              agent: person(a),
              team: a.team ? { text: a.team } : null,
              calls: work.calls[i],
              conversations: work.chats[i],
              tickets: work.tickets[i],
              csat: a.csat,
              handleTime: a.handle,
              firstReply: a.firstReply,
              sla: a.sla,
              busy: a.busy,
            },
          })),
        }),
      ],
      [
        card("agentVolume", {
          type: "chart",
          kind: "columns",
          unit: "count",
          series: [
            { key: "calls", color: 1 },
            { key: "chats", color: 2 },
            { key: "tickets", color: 3 },
          ],
          points: list.map((a, i) => ({
            name: { text: a.name.split(" ")[0] },
            values: { calls: work.calls[i], chats: work.chats[i], tickets: work.tickets[i] },
          })),
        }),
        card(
          "csatByAgent",
          {
            type: "bars",
            unit: "rating",
            max: 5,
            rows: [...list]
              .sort((a, b) => b.csat - a.csat)
              .map((a) => ({
                name: person(a),
                value: a.csat,
                tone: a.csat >= CSAT_TARGET ? "good" : "context",
              })),
          },
          { values: { target: CSAT_TARGET } },
        ),
      ],
      [card("agentHours", busyHours(list)), card("coaching", coaching(list))],
    ],
  };
}

/** Each agent's weakest number: the one furthest behind the team's median. */
export function coaching(list: ScopedAgent[]) {
  const measures = [
    { key: "firstReply", unit: "seconds", better: -1 },
    { key: "handle", unit: "seconds", better: -1 },
    { key: "csat", unit: "rating", better: 1 },
    { key: "busy", unit: "percent", better: 1 },
  ] as const;
  const weakest = list.flatMap((a) => {
    const behind = measures
      .map((m) => {
        const middle = round1(median(list.map((x) => x[m.key])));
        return { ...m, middle, own: a[m.key], gap: ((middle - a[m.key]) * m.better) / middle };
      })
      .sort((x, y) => y.gap - x.gap)[0];
    return behind.gap > 0 ? [{ agent: a, ...behind }] : [];
  });
  return {
    type: "table" as const,
    columns: [
      { key: "agent" },
      { key: "weakest" },
      { key: "own" },
      { key: "median" },
      { key: "gap" },
    ],
    rows: weakest
      .sort((a, b) => b.gap - a.gap)
      .slice(0, 4)
      .map((w) => ({
        id: w.agent.id,
        href: `/agents/${w.agent.id}`,
        cells: {
          agent: person(w.agent),
          weakest: { badge: w.key, tone: "neutral" as const },
          // One column holds seconds, stars and percentages, so each cell says what it is.
          own: { value: w.own, unit: w.unit },
          median: { value: w.middle, unit: w.unit },
          gap: { value: round1(w.own - w.middle), unit: w.unit, signed: true },
        },
      })),
  };
}

export function csat(scope: Scope): Report | null {
  const n = counters(scope);
  const responses = n.all(612);
  if (!responses) return null;
  const channelScores = {
    whatsapp: 4.6,
    voice: 4.4,
    webchat: 4.3,
    instagram: 4.1,
    email: 3.9,
  };
  const feedback = [
    ["Mohammed Alqahtani", "ag-nora", "whatsapp", 5, "fast", 1],
    ["Huda Saeed", "ag-ahmed", "voice", 5, "polite", 1],
    ["Ali Rashid", "ag-khalid", "voice", 2, "waited", 2],
    ["Fatimah Noor", "ag-reem", "webchat", 4, "repeat", 2],
    ["Yousef Amin", "ag-faisal", "whatsapp", 1, "notFixed", 3],
  ] as const;
  const agentName = new Map(scope.agents.map((a) => [a.id, a.name]));
  const lastDay = Date.parse(scope.period.to);
  return {
    metrics: [
      metric("score", scope.channel ? channelScores[scope.channel] : 4.4, "rating", plain(0.2)),
      metric("responses", responses, "count", percent(8.4)),
      metric("responseRate", 34, "percent", points(2.1)),
      metric("promoters", 71, "percent", points(3)),
      metric("detractors", 9, "percent", points(-2, -1)),
      metric("unanswered", n.all(14), "count", plain(4, -1)),
    ],
    rows: [
      [
        card(
          "ratings",
          {
            type: "bars",
            unit: "count",
            rows: partsOf(responses, [
              ["stars5", 434],
              ["stars4", 93],
              ["stars3", 30],
              ["stars2", 32],
              ["stars1", 23],
            ]),
          },
          { values: { count: responses } },
        ),
        card("csatByChannel", {
          type: "bars",
          unit: "rating",
          max: 5,
          rows: Object.entries(channelScores)
            .filter(([c]) => !scope.channel || c === scope.channel)
            .map(([name, value]) => ({ name, value })),
        }),
      ],
      [
        card(
          "scoreOverTime",
          rateOverTime(scope.period, "score", 4.4, 0.2, {
            unit: "rating",
            domain: [3.5, 5],
            target: CSAT_TARGET,
          }),
        ),
        card("lowScores", {
          type: "bars",
          unit: "count",
          rows: partsOf(n.all(55), [
            ["waitedLong", 24],
            ["notSolved", 16],
            ["agentTone", 9],
            ["wrongInfo", 6],
          ]).map((r) => ({ ...r, tone: "bad" as const })),
        }),
      ],
      [
        card("feedback", {
          type: "table",
          columns: [
            { key: "customer" },
            { key: "agent" },
            { key: "channel" },
            { key: "rating", unit: "count" },
            { key: "comment" },
            { key: "date" },
          ],
          rows: feedback
            .filter(
              ([, agent, channel]) =>
                agentName.has(agent) && (!scope.channel || channel === scope.channel),
            )
            .map(([customer, agent, channel, rating, comment, ago]) => ({
              id: customer,
              cells: {
                customer: { text: customer },
                agent: { person: { id: agent, name: agentName.get(agent)! } },
                channel,
                rating,
                comment: `comments.${comment}`,
                date: {
                  date: new Date(lastDay - (ago - 1) * 86_400_000).toISOString().slice(0, 10),
                },
              },
            })),
        }),
      ],
    ],
  };
}

export function aiInsights(scope: Scope): Report | null {
  const n = counters(scope);
  const total = n.chats(week.chats);
  if (!total) return null;
  const [positive, neutral, negative] = spread(total, [742, 388, 118]);
  const tags = namedColumns(
    "conversations",
    [
      ["order", 312],
      ["billing", 236],
      ["delivery", 188],
      ["stock", 156],
      ["refund", 104],
      ["tech", 82],
    ].map(([name, value]) => ({ name: name as string, value: n.chats(value as number) })),
  );
  return {
    metrics: [
      metric("analysed", total, "count", text("ofAll", { share: 100 }, "positive")),
      metric("topics", 34, "count", plain(3)),
      metric("sentiment", 0.42, "score", plain(0.08)),
      metric("negative", negative, "count", plain(-14, -1)),
      metric("riskFlags", n.chats(23), "count", plain(5, -1)),
      metric("autoTagged", 96, "percent", points(2)),
    ],
    rows: [
      [
        card("topTopics", {
          type: "bars",
          unit: "count",
          rows: (
            [
              ["orderStatus", 284],
              ["billingQuestion", 212],
              ["deliveryDelay", 168],
              ["availability", 141],
              ["refundRequest", 96],
              ["technicalIssue", 74],
            ] as const
          ).map(([name, value]) => ({ name, value: n.chats(value) })),
        }),
        card("riskTopics", {
          type: "table",
          columns: [
            { key: "topic" },
            { key: "volume", unit: "count" },
            { key: "sentiment", unit: "score" },
            { key: "change" },
          ],
          rows: (
            [
              ["deliveryDelay", 168, -0.61, 34],
              ["refundRequest", 96, -0.48, 21],
              ["doubleCharged", 41, -0.72, 18],
              ["appCrash", 28, -0.39, 12],
              ["wrongItem", 22, -0.55, 0],
            ] as const
          ).map(([topic, volume, sentiment, change]) => ({
            id: topic,
            cells: { topic, volume: n.chats(volume), sentiment, change: trendBadge(change) },
          })),
        }),
      ],
      [
        card("negativeHours", byHour(negative, "bad")),
        card(
          "sentimentMix",
          {
            type: "split",
            unit: "count",
            rows: [
              { name: "positive", value: positive },
              { name: "neutral", value: neutral },
              { name: "negative", value: negative },
            ],
          },
          { values: { count: total } },
        ),
      ],
      scope.whole
        ? [
            card("noticed", {
              type: "insights",
              keys: ["deliveryTripled", "billingSlow", "arabicHigher"],
            }),
            card("aiTags", tags),
          ]
        : [card("aiTags", tags)],
    ],
  };
}

export function customerStage(scope: Scope): Report | null {
  const n = counters(scope);
  const flow = [
    ["new", 412],
    ["engaged", 324],
    ["active", 268],
    ["resolved", 231],
    ["retained", 201],
  ] as const;
  const stages = flow.map(([name, value]) => ({ name, value: n.all(value) }));
  const [fresh, , active, , retained] = stages.map((s) => s.value);
  if (!fresh) return null;
  const churned = n.all(38);
  const sources = [
    ["website", 142, 104, 88, 4.6],
    ["googleAds", 98, 71, 54, 4.4],
    ["instagramBio", 74, 42, 28, 4.1],
    ["emailSignature", 52, 31, 21, 4.3],
    ["print", 46, 20, 10, 3.8],
  ] as const;
  const column = (total: number, i: 1 | 2 | 3) =>
    spread(
      total,
      sources.map((s) => s[i]),
    );
  const [byNew, byActive, byRetained] = [column(fresh, 1), column(active, 2), column(retained, 3)];
  return {
    metrics: [
      metric("newContacts", fresh, "count", percent(11.2)),
      metric("becameActive", active, "count", text("ofNew", { share: pct(active, fresh) })),
      metric("retained", retained, "count", text("ofActive", { share: pct(retained, active) })),
      metric("churned", churned, "count", plain(-6, -1)),
      metric("timeToActive", 3120, "minutes", time(-360, "minutes")),
      metric("repeatRate", 31, "percent", points(2, -1)),
    ],
    rows: [
      [card("stageFlow", { type: "stages", rows: stages })],
      [
        card("dropOff", {
          type: "bars",
          unit: "count",
          rows: stages.slice(1).map((s, i) => ({
            name: `steps.${s.name}`,
            value: stages[i].value - s.value,
            tone: "bad",
          })),
        }),
        card("stageTime", {
          type: "bars",
          unit: "minutes",
          rows: [
            { name: "new", value: 135 },
            { name: "engaged", value: 2210 },
            { name: "active", value: 1180 },
            { name: "resolved", value: 480 },
          ],
        }),
      ],
      [
        card("stageByChannel", {
          type: "split",
          unit: "count",
          rows: partsOf(
            retained,
            (
              [
                ["voice", 46],
                ["whatsapp", 118],
                ["webchat", 24],
                ["instagram", 13],
              ] as const
            )
              .filter(([c]) => !scope.channel || c === scope.channel)
              .map(([c, w]) => [c, w]),
          ),
        }),
        card(
          "churnReasons",
          {
            type: "bars",
            unit: "count",
            rows: partsOf(churned, [
              ["neverResolved", 14],
              ["price", 11],
              ["slowReply", 8],
              ["competitor", 5],
            ]).map((r) => ({ ...r, tone: "bad" as const })),
          },
          { values: { count: churned } },
        ),
      ],
      [
        card("bySource", {
          type: "table",
          columns: [
            { key: "source" },
            { key: "new", unit: "count" },
            { key: "active", unit: "count" },
            { key: "retained", unit: "count" },
            { key: "conversion", unit: "percent" },
            { key: "csat", unit: "rating" },
            { key: "quality" },
          ],
          rows: sources.map(([source, , , , score], i) => {
            const conversion = share(byRetained[i], byNew[i]);
            return {
              id: source,
              cells: {
                source,
                new: byNew[i],
                active: byActive[i],
                retained: byRetained[i],
                conversion,
                csat: score,
                quality:
                  (conversion ?? 0) >= 50
                    ? { badge: "strong", tone: "positive" }
                    : (conversion ?? 0) >= 30
                      ? { badge: "average", tone: "neutral" }
                      : { badge: "weak", tone: "warning" },
              },
            };
          }),
        }),
      ],
    ],
  };
}

const pct = (part: number, whole: number) => Math.round(share(part, whole) ?? 0);
