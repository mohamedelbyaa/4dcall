import {
  agentChannels,
  type Activity,
  type AgentDetails,
  type AgentReport,
  type ChannelStats,
  type Performance,
  type Routing,
  type ShiftDay,
  type Skill,
  type SkillLevel,
  type WorkedPart,
} from "../lib/types";

// Mock data in the shape of the Demo file (628:62453 – 628:64520). Read only by services/.
// Nora has the design's own numbers; the others get the same shape at their own scale.

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

type Seed = [
  id: string,
  title: string,
  skills: string,
  csat: number,
  openTickets: number,
  /** Seconds in the current status. */
  statusFor: number,
];

const seeds: Seed[] = [
  ["nora", "Senior agent", "Arabic:native English:good Billing:expert Refunds:basic", 4.6, 3, 192],
  ["ahmed", "Agent", "Arabic:native English:good", 4.4, 5, 340],
  ["reem", "Senior agent", "Arabic:native English:expert", 4.7, 2, 95],
  ["sara", "Agent", "Arabic:native English:good Refunds:expert", 4.5, 4, 610],
  ["lina", "Agent", "Arabic:native", 4.1, 6, 480],
  ["fahad", "Agent", "Arabic:native English:basic", 4.2, 1, 93_600],
  ["khalid", "Senior agent", "Arabic:native English:good", 4.8, 3, 75],
  ["huda", "Agent", "Arabic:native Refunds:good", 4.3, 7, 415],
  ["omar", "Agent", "Arabic:native English:good", 4.4, 2, 1260],
  ["maha", "Agent", "Arabic:native", 3.9, 0, 259_200],
  ["yousef", "Senior agent", "Arabic:native English:expert Technical:expert", 4.7, 5, 220],
  ["dana", "Agent", "English:native Technical:good", 4.3, 3, 72_000],
  ["bader", "Agent", "Arabic:native Technical:good", 4.0, 8, 660],
  ["latifa", "Agent", "Arabic:native English:good", 4.5, 1, 100_800],
  ["majed", "Agent", "Arabic:native Sales:expert", 4.6, 2, 150],
  ["abeer", "Agent", "Arabic:native English:good Sales:good", 4.4, 4, 530],
  ["turki", "Agent", "Arabic:native Sales:basic", 4.0, 3, 240],
  ["salma", "Senior agent", "Arabic:native English:good Billing:expert", 4.7, 6, 60],
  ["nasser", "Agent", "Arabic:native Billing:good", 4.2, 2, 108_000],
  ["ghada", "Agent", "Arabic:native English:good", 4.3, 1, 890],
  ["hessa", "Agent", "Arabic:native English:good", 4.5, 2, 79_200],
  ["faisal", "Agent", "Arabic:native", 4.1, 0, 86_400],
  ["jana", "Agent", "Arabic:native English:basic", 4.2, 0, 252_000],
];

const toSkills = (list: string): Skill[] =>
  list.split(" ").map((s, i) => {
    const [name, level] = s.split(":");
    return {
      name,
      level: level as SkillLevel,
      setBy: i === 0 ? null : i === 1 ? "Layla Alharbi" : "Omar Alqahtani",
      since: ["2026-03-12", "2026-03-14", "2026-08-04", "2026-10-12"][i] ?? "2026-10-12",
    };
  });

export const defaultRouting: Routing = {
  channels: {
    voice: { on: true, limit: 1 },
    whatsapp: { on: true, limit: 3 },
    instagram: { on: false, limit: 2 },
    messenger: { on: false, limit: 2 },
    webchat: { on: true, limit: 2 },
  },
  maxChats: 4,
  skills: [],
  autoAccept: 3,
  noAnswer: 20,
  onMissed: "queue",
  ifOffline: "next",
  overflow: true,
  campaigns: false,
};

/** Free extensions start here. */
export const FIRST_FREE_EXT = 1042 + seeds.length;

export const details: AgentDetails[] = seeds.map(
  ([id, jobTitle, skills, csat, openTickets, statusFor], i) => ({
    id: `ag-${id}`,
    ext: String(1042 + i),
    jobTitle,
    routing: {
      ...defaultRouting,
      channels: { ...defaultRouting.channels, instagram: { on: i % 3 === 0, limit: 2 } },
      skills: toSkills(skills),
    },
    workplaces: ["browser", "mobile"],
    csat,
    openTickets,
    statusFor,
  }),
);

const round1 = (n: number) => Math.round(n * 10) / 10;

/** 30 days of the design's Performance tab, by channel. */
const channelBase: ChannelStats[] = [
  { channel: "voice", handled: 412, speed: 9, handleTime: 348, fixedFirst: 74, csat: 4.5 },
  { channel: "whatsapp", handled: 486, speed: 65, handleTime: 680, fixedFirst: 81, csat: 4.7 },
  { channel: "instagram", handled: 142, speed: 130, handleTime: 485, fixedFirst: 79, csat: 4.6 },
  { channel: "messenger", handled: 96, speed: 110, handleTime: 460, fixedFirst: 76, csat: 4.4 },
  { channel: "webchat", handled: 148, speed: 38, handleTime: 372, fixedFirst: 83, csat: 4.8 },
];

const isoDay = (t: number) => new Date(t).toISOString().slice(0, 10);

function performance(scale: number, csat: number, now: number, weeks: number): Performance {
  const n = (x: number) => Math.round(x * scale);
  const d = csat - 4.6;
  const channels = channelBase.map((c) => ({
    ...c,
    handled: n(c.handled),
    csat: Math.min(5, round1(c.csat + d)),
  }));
  const calls = channels[0].handled;
  const chats = channels.slice(1).reduce((sum, c) => sum + c.handled, 0);
  const outbound = n(44);
  const answered = calls - outbound;
  const missed = n(6);
  return {
    channels,
    total: { value: calls + chats, change: 6 },
    ticketsClosed: { value: n(212), change: n(18) },
    fixedFirst: { value: Math.round(78 + d * 10), change: 3 },
    csat,
    teamCsat: 4.4,
    qa: {
      score: Math.round(91 + d * 12),
      reviews: Math.max(1, n(12)),
      parts: {
        greeting: Math.round(96 + d * 6),
        understood: Math.round(90 + d * 10),
        answer: Math.round(88 + d * 12),
        tone: Math.round(94 + d * 8),
        closing: Math.round(87 + d * 14),
      },
    },
    voice: {
      offered: answered + missed,
      answered,
      missed: { value: missed, change: 2 },
      outbound,
      talkTime: 292,
      holdTime: { value: 38, change: -6 },
      wrapUp: 56,
      transfers: n(21),
    },
    messaging: {
      handled: { value: chats, change: 9 },
      atOnce: 2.6,
      sent: n(9412),
      templates: n(318),
      stopped: 3,
      reopened: { value: 4, change: 1 },
      firstReply: 72,
    },
    tickets: {
      created: n(86),
      reopened: n(9),
      overdue: Math.min(3, n(3)),
      timeToClose: 380,
      withinSla: Math.round(94 + d * 6),
      weeks: [
        [48, 20],
        [54, 25],
        [57, 19],
        [53, 22],
      ]
        .slice(-weeks)
        .map(([closed, created], i, all) => {
          const end = now - (all.length - 1 - i) * 7 * DAY;
          return {
            from: isoDay(end - 6 * DAY),
            to: isoDay(end),
            closed: Math.round((closed * scale * 4) / all.length),
            created: Math.round((created * scale * 4) / all.length),
          };
        }),
    },
    sentiment: {
      score: { value: round1(3.8 + d), change: 0.4 },
      positive: { value: Math.round(72 + d * 10), change: 5 },
      neutral: 22,
      negative: { value: Math.max(0, 6 - Math.round(d * 10)), change: -2 },
    },
  };
}

/** Minutes after midnight in the organization's time zone (UTC+3, no summer time). */
const minutesOf = (now: number) => (Math.floor(now / 60_000) + 180) % 1440;
const dayStart = (now: number) => now - minutesOf(now) * 60_000 - (now % 60_000);

/** Shifts by weekday, Sunday first. Friday and Saturday are off. */
const morning = { name: "Morning A", from: 480, to: 960 };
const late = { name: "Late shift", from: 660, to: 1140 };

/** What the agent did in a full shift: a short break, lunch, and work in between. */
function fullDay(weekday: number): WorkedPart[] {
  const parts: WorkedPart[] = [
    { kind: "worked", from: weekday === 1 ? 504 : 480, to: 630 },
    { kind: "break", from: 630, to: 645 },
    { kind: "worked", from: 645, to: 780 },
    { kind: "break", from: 780, to: 810 },
    { kind: "worked", from: 810, to: weekday === 2 ? 972 : 960 },
  ];
  return weekday === 1 ? [{ kind: "late", from: 480, to: 504 }, ...parts] : parts;
}

function weekFrom(start: number, now: number): ShiftDay[] {
  const today = dayStart(now);
  const minute = minutesOf(now);
  return Array.from({ length: 7 }, (_, weekday) => {
    const at = start + weekday * DAY;
    // 12:00 UTC is the same date in Riyadh.
    const date = isoDay(at + 12 * HOUR);
    if (weekday > 4) return { date, shift: null, parts: [], breaks: 0 };
    const shift = weekday === 4 ? late : morning;
    const shifted = weekday === 4 ? 180 : 0;
    const done = fullDay(weekday).map((p) => ({
      ...p,
      from: p.from + shifted,
      to: p.to + shifted,
    }));
    const parts =
      at > today
        ? []
        : at < today
          ? done
          : done.filter((p) => p.from < minute).map((p) => ({ ...p, to: Math.min(p.to, minute) }));
    return { date, shift, parts, breaks: 45 };
  });
}

function activityOf(now: number, onCall: boolean): Activity[] {
  const at = (minutes: number) => new Date(now - minutes * 60_000).toISOString();
  const list: Omit<Activity, "id">[] = [
    {
      at: at(15),
      kind: "ticketClosed",
      group: "tickets",
      subject: "#T-4799",
      facts: { name: "Card charged twice", time: 130 },
    },
    {
      at: at(32),
      kind: "chatEnded",
      group: "chats",
      channel: "whatsapp",
      subject: "Mohammed Alharbi",
      facts: { count: 9, reply: 42, csat: 5 },
    },
    { at: at(50), kind: "backFromBreak", group: "status", facts: {} },
    {
      at: at(99),
      kind: "chatReplied",
      group: "chats",
      channel: "instagram",
      subject: "@sara.k",
      facts: { reply: 48 },
    },
    {
      at: at(120),
      kind: "ticketCreated",
      group: "tickets",
      subject: "#T-4821",
      facts: { name: "Refund not received", priority: "high" },
    },
    { at: at(198), kind: "missedCall", group: "calls", channel: "voice", facts: { ring: 20 } },
    {
      at: at(245),
      kind: "chatTransferred",
      group: "chats",
      channel: "webchat",
      subject: "/pricing",
      facts: { queue: "Sales · WhatsApp" },
    },
    {
      at: at(378),
      kind: "signedIn",
      group: "status",
      facts: { device: "Chrome · macOS", city: "Riyadh" },
    },
    { at: at(1330), kind: "signedOut", group: "status", facts: { time: 492 } },
    {
      at: at(1370),
      kind: "callReviewed",
      group: "calls",
      channel: "voice",
      by: "Omar Alqahtani",
      facts: { score: 92 },
    },
    {
      at: at(1600),
      kind: "chatEnded",
      group: "chats",
      channel: "messenger",
      subject: "Faisal Alotaibi",
      facts: { count: 14, reply: 65, csat: 4 },
    },
    {
      at: at(7 * 1440 - 200),
      kind: "limitChanged",
      group: "account",
      by: "Layla Alharbi",
      facts: { channel: "whatsapp", from: 2, to: 3 },
    },
    {
      at: at(23 * 1440),
      kind: "skillAdded",
      group: "account",
      by: "Omar Alqahtani",
      subject: "Refunds",
      facts: { level: "basic" },
    },
    {
      at: at(34 * 1440),
      kind: "shiftSet",
      group: "account",
      by: "Omar Alqahtani",
      subject: "Morning A",
      facts: {},
    },
    { at: at(51 * 1440), kind: "passwordReset", group: "account", by: "Layla Alharbi", facts: {} },
  ];
  if (onCall)
    list.unshift({
      at: at(3),
      kind: "onCall",
      group: "calls",
      channel: "voice",
      subject: "+966 55 ••• 2210",
      facts: { queue: "Support · AR" },
    });
  return list.map((a, i) => ({ ...a, id: `ac-${i}` }));
}

export function reportOf(agent: AgentDetails, now: number, onCall: boolean): AgentReport {
  const csat = agent.csat ?? 4.2;
  // Between 0.7 and 1: the same work at each agent's own pace. Nora = 1.
  const pace = Math.min(1, 1 - (4.6 - csat) * 0.4);
  const n = (x: number) => Math.round(x * pace);
  const today = dayStart(now);
  const sunday = today - ((new Date(today + 12 * HOUR).getUTCDay() + 7) % 7) * DAY;
  const channels = Object.fromEntries(
    agentChannels.map((c, i) => [c, n([18, 14, 5, 1, 4][i])]),
  ) as AgentReport["today"]["channels"];
  const missed = Math.min(2, channels.voice);
  const date = (days: number) => isoDay(now + days * DAY);
  return {
    today: {
      answered: channels.voice - missed,
      missed,
      channels,
      firstReply: 72,
      ticketsClosed: n(7),
      csat7: { value: csat, change: 0.3 },
      sla: { value: Math.round(96 * (0.6 + pace * 0.4)), change: 2 },
      time: { available: n(95), calls: n(190), chats: n(160), break: 45, wrapUp: n(22) },
      signedInAt: new Date(now - 378 * 60_000).toISOString(),
    },
    week: [31, 38, 33, 45, 52, 42, 0].map((count, i) => ({
      date: isoDay(now - (6 - i) * DAY),
      count: i === 6 ? agentChannels.reduce((sum, c) => sum + channels[c], 0) : n(count),
    })),
    csatTrend: [4.1, 4.2, 4.3, 4.5, 4.4, 4.7, 4.6].map((v, i) => ({
      agent: Math.min(5, round1(v + csat - 4.6)),
      team: [4.0, 4.1, 4.2, 4.3, 4.3, 4.4, 4.4][i],
    })),
    topics: [
      { name: "Refunds and returns", count: n(42), csat: 4.4, handleTime: 372, trend: "rising" },
      { name: "Delivery delays", count: n(31), csat: 4.5, handleTime: 302, trend: "steady" },
      { name: "Invoice copies", count: n(24), csat: 4.8, handleTime: 228, trend: "falling" },
      { name: "Plan upgrades", count: n(18), csat: 4.9, handleTime: 260, trend: "rising" },
    ],
    performance: {
      "7": performance(pace * 0.24, csat, now, 1),
      "30": performance(pace, csat, now, 4),
      "90": performance(pace * 2.9, csat, now, 4),
    },
    openTickets: [
      { number: "#T-4821", subject: "Refund not received", priority: "high" as const, hours: 2 },
      {
        number: "#T-4807",
        subject: "Invoice copy for October",
        priority: "medium" as const,
        hours: 26,
      },
      {
        number: "#T-4790",
        subject: "Change delivery address",
        priority: "low" as const,
        hours: -24,
      },
      { number: "#T-4776", subject: "Downgrade plan", priority: "medium" as const, hours: 70 },
    ]
      .slice(0, agent.openTickets)
      .map(({ hours, ...t }) => ({ ...t, due: new Date(now + hours * HOUR).toISOString() })),
    schedule: {
      weeks: {
        last: weekFrom(sunday - 7 * DAY, now),
        this: weekFrom(sunday, now),
        next: weekFrom(sunday + 7 * DAY, now),
      },
      adherence: 94,
      teamAdherence: 91,
      timeOff: [
        { id: "to-1", kind: "annual", from: date(8), to: date(9), status: "approved" },
        { id: "to-2", kind: "personal", from: date(50), to: date(50), status: "waiting" },
        { id: "to-3", kind: "sick", from: date(-27), to: date(-27), status: "taken" },
      ],
      balance: {
        annual: { left: 14, total: 21 },
        sick: { left: 9, total: 10 },
        personal: { left: 2, total: 3 },
      },
      pattern: { name: "Morning A", from: 480, to: 960, since: "2026-10-01", overtime: 210 },
    },
    activity: activityOf(now, onCall),
  };
}
