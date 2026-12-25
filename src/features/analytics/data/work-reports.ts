import { reportChannels } from "../lib/filters";
import { share, spread, sum } from "../lib/numbers";
import type { Name, Report, TableRow } from "../lib/types";
import {
  byHour,
  card,
  chatShare,
  counters,
  metric,
  namedColumns,
  overTime,
  partsOf,
  percent,
  plain,
  points,
  queueShare,
  rateOverTime,
  text,
  time,
  week,
  type Scope,
} from "./scope";

// Mock reports about the work itself: calls, conversations, channels, tickets, service level.

export function overview(scope: Scope): Report {
  const n = counters(scope);
  const calls = n.calls(week.calls);
  const [answered, missed, voicemail, abandoned] = outcomes(calls);
  const chats = n.chats(week.chats);
  const whatsapp =
    scope.channel && scope.channel !== "whatsapp"
      ? 0
      : counters({ ...scope, channel: null }).chats(2340);
  const [incoming, outgoing] = spread(whatsapp, [1120, 1220]);
  const links = [
    ["website", "whatsappLink", 412, 268, 96, "active"],
    ["googleAds", "clickToCall", 298, 201, 74, "active"],
    ["instagramBio", "whatsappLink", 186, 119, 41, "active"],
    ["emailSignature", "webChat", 134, 77, 22, "low"],
    ["print", "qrCode", 88, 54, 19, "paused"],
  ] as const;
  return {
    metrics: [
      metric("calls", calls || null, "count", percent(12.4)),
      metric("answerRate", share(answered, answered + missed + abandoned), "percent", points(3.1)),
      metric("conversations", chats || null, "count", percent(8)),
      metric("firstReply", chats ? 134 : null, "seconds", time(11)),
      metric("handleTime", calls ? 272 : null, "seconds", time(-22)),
      metric("missed", calls ? missed : null, "count", percent(9.2, -1)),
    ],
    rows: [
      [
        card(
          "dailyVolume",
          overTime(scope.period, [
            ["voice", calls, 1],
            ["whatsapp", scoped(scope, "whatsapp"), 2],
            ["webchat", scoped(scope, "webchat"), 3],
          ]),
        ),
        card("activity", byHour(calls + chats)),
      ],
      [
        card(
          "outcomes",
          {
            type: "split",
            unit: "count",
            rows: outcomeRows(answered, missed, voicemail, abandoned),
          },
          { values: { count: calls } },
        ),
        card("whatsappMessages", {
          type: "stack",
          parts: [
            {
              type: "split",
              unit: "count",
              rows: [
                { name: "incoming", value: incoming },
                { name: "outgoing", value: outgoing },
              ],
            },
            overTime(
              scope.period,
              [
                ["incoming", incoming, 1],
                ["outgoing", outgoing, 2],
              ],
              { kind: "lines" },
            ),
          ],
        }),
        card("serviceLevel", {
          type: "goal",
          value: 92,
          target: 90,
          rows: scope.queues
            .filter((q) => levels[q.id])
            .slice(0, 4)
            .map((q) => ({ name: { text: q.name }, value: levels[q.id] })),
        }),
      ],
      [
        card("links", {
          type: "table",
          columns: [
            { key: "source" },
            { key: "medium" },
            { key: "conversations", unit: "count" },
            { key: "qualified", unit: "count" },
            { key: "tickets", unit: "count" },
            { key: "status" },
          ],
          rows: links.map(([source, medium, conversations, qualified, tickets, status]) => ({
            id: source,
            cells: {
              source,
              medium,
              conversations: n.all(conversations),
              qualified: n.all(qualified),
              tickets: n.all(tickets),
              status: {
                badge: status,
                tone: status === "active" ? "positive" : status === "low" ? "warning" : "neutral",
              },
            },
          })),
        }),
      ],
    ],
  };
}

const levels: Record<string, number> = {
  "support-ar": 94,
  "sales-voice": 91,
  billing: 86,
  "support-en": 95,
  "sales-whatsapp": 93,
  "web-chat": 96,
  "key-accounts": 98,
};

const outcomes = (calls: number) =>
  spread(calls, [week.answered, week.missed, week.voicemail, week.abandoned]);
const outcomeRows = (...values: number[]) =>
  (["answered", "missedCalls", "voicemail", "abandoned"] as const).map((name, i) => ({
    name,
    value: values[i],
  }));

/** Conversations of one channel, or nothing when the filter is on another one. */
function scoped(scope: Scope, channel: keyof typeof chatShare): number {
  if (scope.channel && scope.channel !== channel) return 0;
  return counters({ ...scope, channel }).chats(week.chats);
}

export function calls(scope: Scope): Report | null {
  const n = counters(scope);
  const total = n.calls(week.calls);
  if (!total) return null;
  const [answered, missed, voicemail, abandoned] = outcomes(total);
  const [incoming, outgoing] = spread(total, [1480, 860]);
  const waits: Record<string, number> = {
    billing: 284,
    "support-ar": 203,
    "sales-voice": 166,
    "support-en": 121,
    "key-accounts": 74,
  };
  const numbers = [
    ["+966 11 234 5678", "mainLine", 982, 871, 111, 32],
    ["+966 11 234 5690", "sales", 614, 548, 66, 41],
    ["+966 11 234 5691", "billing", 438, 352, 86, 64],
    ["920 00 0000", "tollFree", 206, 182, 24, 27],
    ["+966 55 123 4567", "whatsappVoice", 100, 89, 11, 19],
  ] as const;
  const inbound = spread(
    total,
    numbers.map((r) => r[2]),
  );
  // Answered and not answered of each number, so that both columns add up to the numbers above.
  const lost = spread(
    missed,
    numbers.map((r) => r[4]),
  );
  const picked = spread(
    answered,
    numbers.map((r) => r[3]),
  );
  const hungUp = spread(abandoned, inbound);
  const rate = share(answered, answered + missed + abandoned)!;
  return {
    metrics: [
      metric("calls", total, "count", percent(12.4)),
      metric("answered", answered, "count", percent(14.1)),
      metric("missed", missed, "count", percent(9.2, -1)),
      metric("callTime", 272, "seconds", time(-22)),
      metric("wait", 38, "seconds", time(6)),
      metric("abandonRate", share(abandoned, total), "percent", points(-0.8, -1)),
    ],
    rows: [
      [
        card(
          "callVolume",
          overTime(scope.period, [
            ["incoming", incoming, 1],
            ["outgoing", outgoing, 2],
          ]),
        ),
        card(
          "answerRate",
          rateOverTime(scope.period, "answerRate", rate, 5, { unit: "percent", domain: [60, 100] }),
        ),
      ],
      [
        card(
          "outcomes",
          {
            type: "split",
            unit: "count",
            rows: outcomeRows(answered, missed, voicemail, abandoned),
          },
          { values: { count: total } },
        ),
        card("peakHours", byHour(total)),
        card("longestWaits", {
          type: "bars",
          unit: "seconds",
          rows: scope.queues
            .filter((q) => waits[q.id])
            .map((q) => ({ name: { text: q.name }, value: waits[q.id] }))
            .sort((a, b) => b.value - a.value),
        }),
      ],
      [
        card("byNumber", {
          type: "table",
          columns: [
            { key: "number" },
            { key: "label" },
            { key: "calls", unit: "count" },
            { key: "answered", unit: "count" },
            { key: "missed", unit: "count" },
            { key: "wait", unit: "seconds" },
            { key: "answerRate", unit: "percent" },
          ],
          rows: numbers.map(([number, label, , , , wait], i) => ({
            id: number,
            cells: {
              number: { text: number },
              label,
              calls: inbound[i],
              answered: picked[i],
              missed: lost[i],
              wait,
              answerRate: share(picked[i], picked[i] + lost[i] + hungUp[i]),
            },
          })),
        }),
      ],
    ],
  };
}

export function conversations(scope: Scope): Report | null {
  const n = counters(scope);
  const total = n.chats(week.chats);
  if (!total) return null;
  const resolved = n.chats(week.resolved);
  const weights = scope.agents.map((a) => a.chats);
  const handled = spread(total, weights);
  const closed = spread(
    resolved,
    scope.agents.map((a) => a.chatsResolved),
  );
  return {
    metrics: [
      metric("newConversations", total, "count", percent(8)),
      metric("resolved", resolved, "count", percent(9.4)),
      metric("stillOpen", n.chats(142), "count", percent(4.1, -1)),
      metric("firstReply", 134, "seconds", time(11)),
      metric("resolution", 222, "minutes", time(-18, "minutes")),
      metric("reopened", n.chats(38), "count", plain(-6, -1)),
    ],
    rows: [
      [
        card(
          "newResolved",
          overTime(scope.period, [
            ["new", total, 1],
            ["resolved", resolved, 2],
          ]),
        ),
        card("channelMix", {
          type: "split",
          unit: "count",
          rows: Object.keys(chatShare)
            .filter((c) => !scope.channel || c === scope.channel)
            .map((c) => ({ name: c, value: scoped(scope, c as keyof typeof chatShare) })),
        }),
      ],
      [
        card(
          "firstReplyTime",
          namedColumns(
            "replies",
            partsOf(total, [
              ["under1m", 412],
              ["1to2m", 318],
              ["2to5m", 286],
              ["5to15m", 142],
              ["15to60m", 62],
              ["over1h", 28],
            ]),
          ),
        ),
        card("busiestHours", byHour(total)),
      ],
      [
        card("perAgent", {
          type: "table",
          columns: [
            { key: "agent" },
            { key: "team" },
            { key: "handled", unit: "count" },
            { key: "resolved", unit: "count" },
            { key: "firstReply", unit: "seconds" },
            { key: "resolution", unit: "minutes" },
            { key: "csat", unit: "rating" },
          ],
          rows: scope.agents.map((a, i) => ({
            id: a.id,
            href: `/agents/${a.id}`,
            cells: {
              agent: { person: { id: a.id, name: a.name } },
              team: a.team ? { text: a.team } : null,
              handled: handled[i],
              resolved: closed[i],
              firstReply: a.firstReply,
              resolution: a.resolution,
              csat: a.csat,
            },
          })),
        }),
      ],
    ],
  };
}

export function channels(scope: Scope): Report {
  const n = counters(scope);
  const shown = reportChannels.filter((c) => !scope.channel || c === scope.channel);
  const count = (c: (typeof reportChannels)[number]) =>
    c === "voice" ? n.calls(week.calls) : scoped(scope, c);
  const total = sum(shown.map(count));
  const busiest = [...shown].sort((a, b) => count(b) - count(a))[0];
  /** First reply in seconds, resolution in minutes. */
  const quality = {
    voice: [38, null, 4.4, 94],
    whatsapp: [62, 192, 4.6, 93],
    webchat: [44, 108, 4.3, 96],
    instagram: [258, 504, 4.1, 71],
    email: [7560, 842, 3.9, 62],
  } as const;
  const linked = { voice: 100, whatsapp: 100, webchat: 61, email: 48, instagram: 22 };
  const switches: [string, (number | null)[]][] = [
    ["voice", [null, 96, 14, 6, 18]],
    ["whatsapp", [88, null, 12, 9, 11]],
    ["webchat", [34, 41, null, 3, 8]],
    ["instagram", [7, 26, 4, null, 2]],
    ["email", [19, 11, 2, 1, null]],
  ];
  const moves = spread(
    n.all(412),
    switches.flatMap(([, row]) => row.map((v) => v ?? 0)),
  );
  const status = (c: string) =>
    c === "email" || c === "instagram"
      ? ({ badge: "degraded", tone: "warning" } as const)
      : ({ badge: "connected", tone: "positive" } as const);
  const off = { badge: "notConnected", tone: "neutral" } as const;
  const performance: TableRow[] = shown.map((c) => {
    const [reply, resolution, csat, sla] = quality[c];
    return {
      id: c,
      channel: c,
      cells: {
        channel: c,
        status: status(c),
        interactions: count(c),
        share: share(count(c), total),
        firstReply: reply,
        resolution,
        csat,
        sla,
      },
    };
  });
  if (!scope.channel) performance.push({ id: "sms", cells: { channel: "sms", status: off } });
  const health: TableRow[] = (
    [
      ["voice", "good", 99.98, "none30", null, null, null],
      ["whatsapp", "good", 99.94, "apiDelay", "high", 14, 98.2],
      ["webchat", "good", 100, "none30", null, null, null],
      ["instagram", "degraded", 96.4, "tokenFailing", "medium", null, 88.1],
      ["email", "good", 99.7, "spf", null, null, 94.6],
    ] as const
  )
    .filter(([c]) => shown.includes(c))
    .map(([c, state, uptime, incident, rating, templates, delivery]) => ({
      id: c,
      cells: {
        channel: c,
        connection:
          state === "good"
            ? { badge: "healthy", tone: "positive" as const }
            : { badge: "degraded", tone: "warning" as const },
        uptime,
        incident,
        rating,
        templates,
        delivery,
      },
    }));
  if (!scope.channel) {
    health.push({
      id: "sms",
      cells: { channel: "sms", connection: off, incident: "neverConnected" },
    });
  }
  return {
    metrics: [
      metric("channelsLive", 5, "count", text("ofChannels", { count: 6 })),
      metric("interactions", total, "count", percent(9.6)),
      metric("busiestShare", share(count(busiest), total), "percent", text(`busiest.${busiest}`)),
      metric("identity", 74, "percent", points(2.1)),
      metric("firstReply", 108, "seconds", time(6)),
      metric("incidents", 2, "count", plain(1, -1)),
    ],
    rows: [
      [
        card(
          "channelVolume",
          overTime(
            scope.period,
            shown.map((c) => [c, count(c), channelColor[c]]),
            { stacked: true },
          ),
        ),
        card(
          "channelShare",
          { type: "split", unit: "count", rows: shown.map((c) => ({ name: c, value: count(c) })) },
          { values: { count: total } },
        ),
      ],
      [
        card("channelPerformance", {
          type: "table",
          columns: [
            { key: "channel" },
            { key: "status" },
            { key: "interactions", unit: "count" },
            { key: "share", unit: "percent" },
            { key: "firstReply", unit: "seconds" },
            { key: "resolution", unit: "minutes" },
            { key: "csat", unit: "rating" },
            { key: "sla", unit: "percent" },
          ],
          rows: performance,
        }),
      ],
      [
        card("identity", {
          type: "stack",
          note: "identity",
          parts: [
            {
              type: "split",
              unit: "percent",
              rows: [
                { name: "phoneLinked", value: 74 },
                { name: "socialOnly", value: 19 },
                { name: "noIdentifier", value: 7 },
              ],
            },
            {
              type: "bars",
              unit: "percent",
              max: 100,
              rows: shown
                .map((c) => ({ name: c as Name, value: linked[c] }))
                .sort((a, b) => b.value - a.value),
            },
          ],
        }),
        card(
          "switching",
          {
            type: "heat",
            unit: "count",
            tone: "good",
            rows: switches.map(([c]) => c),
            columns: switches.map(([c]) => c),
            values: switches.map(([, row], y) =>
              row.map((v, x) => (v === null ? null : moves[y * row.length + x])),
            ),
          },
          { values: { count: n.all(412) } },
        ),
      ],
      [
        card(
          "channelHealth",
          {
            type: "table",
            columns: [
              { key: "channel" },
              { key: "connection" },
              { key: "uptime", unit: "percent" },
              { key: "incident" },
              { key: "rating" },
              { key: "templates", unit: "count" },
              { key: "delivery", unit: "percent" },
            ],
            rows: health,
          },
          { link: { href: "/channels", key: "openChannels" } },
        ),
      ],
    ],
  };
}

/** A channel keeps its color when others are filtered out. */
const channelColor = {
  voice: 1,
  whatsapp: 2,
  webchat: 3,
  instagram: 4,
  email: "context",
} as const;

export function tickets(scope: Scope): Report | null {
  const n = counters(scope);
  const created = n.all(week.tickets);
  if (!created) return null;
  const resolved = n.all(week.ticketsResolved);
  const open = n.all(142);
  const overdue = n.all(23);
  const categories = [
    ["billingQuestion", 142, 131, 11, 3, 384, 8],
    ["serviceDown", 118, 102, 16, 9, 668, 14],
    ["newOrder", 96, 92, 4, 1, 252, 0],
    ["changeRequest", 74, 66, 8, 4, 584, -5],
    ["complaint", 56, 50, 6, 6, 842, 21],
  ] as const;
  const column = (total: number, i: 1 | 2 | 3 | 4) =>
    spread(
      total,
      categories.map((c) => c[i]),
    );
  const [byCreated, byResolved, byOpen, byOverdue] = [
    column(created, 1),
    column(resolved, 2),
    column(open, 3),
    column(overdue, 4),
  ];
  return {
    metrics: [
      metric("ticketsCreated", created, "count", percent(6.2, -1)),
      metric("ticketsResolved", resolved, "count", percent(8.8)),
      metric("ticketsOpen", open, "count", percent(4.1, -1)),
      metric("overdue", overdue, "count", plain(5, -1)),
      metric("ticketResolution", 492, "minutes", time(-41, "minutes")),
      metric("firstContact", 62, "percent", points(2.4)),
    ],
    rows: [
      [
        card(
          "createdResolved",
          overTime(scope.period, [
            ["created", created, 1],
            ["resolved", resolved, 2],
          ]),
        ),
        card(
          "byPriority",
          {
            type: "bars",
            unit: "count",
            rows: partsOf(created, [
              ["urgent", 52],
              ["high", 124],
              ["normal", 268],
              ["low", 42],
            ]),
          },
          { values: { count: created } },
        ),
      ],
      [
        card(
          "backlog",
          namedColumns(
            "openTickets",
            partsOf(open, [
              ["under1d", 48],
              ["1to3d", 41],
              ["3to7d", 28],
              ["7to14d", 16],
              ["over14d", 9],
            ]),
          ),
        ),
        card("ticketSla", {
          type: "goal",
          value: 89,
          target: 95,
          rows: [
            { name: "firstReply", value: 94 },
            { name: "resolution", value: 86 },
            { name: "urgentTickets", value: 78 },
            { name: "afterHours", value: 71 },
          ],
        }),
      ],
      [
        card("byCategory", {
          type: "table",
          columns: [
            { key: "category" },
            { key: "created", unit: "count" },
            { key: "resolved", unit: "count" },
            { key: "open", unit: "count" },
            { key: "overdue", unit: "count" },
            { key: "resolution", unit: "minutes" },
            { key: "trend" },
          ],
          rows: categories.map(([category, , , , , minutes, change], i) => ({
            id: category,
            cells: {
              category,
              created: byCreated[i],
              resolved: byResolved[i],
              open: byOpen[i],
              overdue: byOverdue[i],
              resolution: minutes,
              trend: trendBadge(change),
            },
          })),
        }),
      ],
    ],
  };
}

/** For things we want less of. */
export const trendBadge = (change: number) =>
  change === 0
    ? ({ badge: "flat", tone: "neutral" } as const)
    : ({
        badge: change > 0 ? "up" : "down",
        tone: change >= 10 ? "negative" : change > 0 ? "warning" : "positive",
        values: { change: Math.abs(change) },
      } as const);

export function serviceLevel(scope: Scope): Report | null {
  const n = counters(scope);
  const breaches = n.all(104);
  if (!breaches) return null;
  // Queue id, minutes allowed, minutes taken, who had it.
  const late = [
    ["C-4821", "Mohammed Alqahtani", "billing", 15, 72, "ag-faisal"],
    ["C-4833", "Huda Saeed", "support-ar", 15, 48, "ag-sara"],
    ["C-4840", "Ali Rashid", "billing", 15, 39, "ag-faisal"],
    ["C-4852", "Fatimah Noor", "key-accounts", 10, 26, "ag-khalid"],
    ["C-4861", "Yousef Amin", "support-ar", 15, 22, "ag-ahmed"],
  ] as const;
  const queueName = new Map(scope.queues.map((q) => [q.id, q.name]));
  const agentName = new Map(scope.agents.map((a) => [a.id, a.name]));
  return {
    metrics: [
      metric("slaMet", 92, "percent", points(3.1)),
      metric("breaches", breaches, "count", plain(-18, -1)),
      metric("firstReply", 134, "seconds", time(11)),
      metric("wait", 38, "seconds", time(6)),
      metric("longestBreach", 252, "minutes", time(-52, "minutes")),
      metric("atRisk", n.all(7), "count", plain(2, -1)),
    ],
    rows: [
      [
        card(
          "slaOverTime",
          rateOverTime(scope.period, "slaMet", 92, 3, {
            unit: "percent",
            domain: [80, 100],
            target: 90,
          }),
        ),
        card(
          "breachesByQueue",
          {
            type: "bars",
            unit: "count",
            rows: partsOf(
              breaches,
              scope.queues.map((q) => [
                { text: q.name },
                (queueShare[q.id] ?? 1) * (100 - (levels[q.id] ?? 95)),
              ]),
            )
              .map((r) => ({ ...r, tone: "bad" as const }))
              .sort((a, b) => b.value - a.value)
              .slice(0, 6),
          },
          { values: { count: breaches } },
        ),
      ],
      [
        card("breachHours", byHour(breaches, "bad", 0.15)),
        card("breachReasons", {
          type: "bars",
          unit: "count",
          rows: partsOf(breaches, [
            ["noAgentFree", 46],
            ["afterHours", 24],
            ["wrongRouting", 19],
            ["escalationDelay", 15],
          ]).map((r) => ({ ...r, tone: "bad" as const })),
        }),
      ],
      [
        card("lateReplies", {
          type: "table",
          columns: [
            { key: "conversation" },
            { key: "customer" },
            { key: "queue" },
            { key: "target", unit: "minutes" },
            { key: "actual", unit: "minutes" },
            { key: "over", unit: "minutes" },
            { key: "owner" },
            { key: "status" },
          ],
          rows: late
            .filter(([, , queue]) => queueName.has(queue))
            .map(([id, customer, queue, target, actual, owner]) => ({
              id,
              cells: {
                conversation: { text: `#${id}` },
                customer: { text: customer },
                queue: { text: queueName.get(queue)! },
                target,
                actual,
                over: actual - target,
                owner: agentName.has(owner)
                  ? { person: { id: owner, name: agentName.get(owner)! } }
                  : null,
                status:
                  actual - target > 10
                    ? { badge: "breached", tone: "negative" }
                    : { badge: "atRisk", tone: "warning" },
              },
            })),
        }),
      ],
    ],
  };
}
