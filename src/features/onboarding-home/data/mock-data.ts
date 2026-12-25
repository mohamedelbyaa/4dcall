import type { AdminHomeData, AgentHomeData } from "../lib/types";

// Mock data copied from the Demo file, "2.1 Admin home — hi-fi" (MOD-12, Flow 05).
// Replaced by the API client later; screens only depend on the types.

export const adminHome: AdminHomeData = {
  timeZone: "Asia/Riyadh",
  kpis: [
    { key: "openConversations", value: "148", note: { count: 31 }, tone: "warning" },
    { key: "callsToday", value: "2,340", note: { rate: 87 }, tone: "positive" },
    { key: "slaBreach", value: "4.2%", note: { target: 5 }, tone: "positive" },
    { key: "agentsOnline", value: "7 / 9", note: { count: 2 }, tone: "positive" },
    { key: "openTickets", value: "96", note: { count: 12 }, tone: "negative" },
  ],
  plan: {
    plan: "Growth",
    active: true,
    renewsOn: "2026-12-01",
    meters: [
      { key: "agentSeats", used: 4, limit: 9 },
      { key: "supervisorSeats", used: 4, limit: 9 },
      { key: "callMinutes", used: 2340, limit: 5000 },
      { key: "whatsappConversations", used: 1248, limit: 2000 },
    ],
  },
  setup: [
    { key: "profile", done: true, href: "/organization" },
    { key: "number", done: false, href: "/channels" },
    { key: "callFlow", done: true, detail: { flow: "Main Support Flow" }, href: "/automation" },
    { key: "team", done: true, detail: { count: 3 }, href: "/organization" },
    // Not drawn in the frame, but the card says "4 of 6": the 6 steps are in MOD-12 §2.
    { key: "inviteAgent", done: true, href: "/organization" },
    { key: "whatsapp", done: false, href: "/channels" },
  ],
  // Same channel states as the Channels page (11.1).
  channels: [
    {
      kind: "voice",
      state: "healthy",
      number: "+966115201856",
      detailKey: "uptime",
      detail: { uptime: 99.9 },
    },
    { kind: "whatsapp", state: "healthy", detailKey: "quality", detail: {} },
    { kind: "webchat", state: "notConnected", detailKey: "notConnected", detail: {} },
    { kind: "instagram", state: "expiring", detailKey: "tokenExpires", detail: { days: 5 } },
    { kind: "email", state: "notConnected", detailKey: "notConnected", detail: {} },
  ],
  activity: [
    {
      id: "a1",
      actor: "Layla Alharbi",
      key: "addedUser",
      values: { user: "Faisal Alotaibi", role: "agent" },
      at: "2026-12-22T09:42:00+03:00",
    },
    {
      id: "a2",
      actor: "Layla Alharbi",
      key: "changedSla",
      values: { team: "Support", target: "20" },
      at: "2026-12-22T09:15:00+03:00",
    },
    {
      id: "a3",
      actor: "Omar Alqahtani",
      key: "createdQueue",
      values: { queue: "Billing · voice" },
      at: "2026-12-21T17:02:00+03:00",
    },
    {
      id: "a4",
      actor: null,
      key: "templateApproved",
      values: { template: "order_update" },
      at: "2026-12-21T14:30:00+03:00",
    },
  ],
  team: { admins: 2, supervisors: 2, agents: 5, invited: 1, seatsTotal: 9 },
  queues: [
    {
      id: "q1",
      name: "Customer Support",
      available: 8,
      staffed: 12,
      waiting: 3,
      avgWaitSec: 38,
      sla: 92,
    },
    {
      id: "q2",
      name: "Sales Enquiries",
      available: 5,
      staffed: 7,
      waiting: 1,
      avgWaitSec: 21,
      sla: 97,
    },
    {
      id: "q3",
      name: "Priority Support",
      available: 3,
      staffed: 4,
      waiting: 0,
      avgWaitSec: null,
      sla: 99,
    },
    { id: "q4", name: "Billing", available: 3, staffed: 4, waiting: 0, avgWaitSec: null, sla: 99 },
  ],
  alerts: [
    {
      id: "al1",
      key: "numberNeedsRouting",
      tone: "warning",
      values: { number: "+966115201856" },
      href: "/automation",
    },
    { id: "al2", key: "whatsappCheckFailed", tone: "negative", values: {}, href: "/channels" },
  ],
};

/** "2.3 Agent home — hi-fi" (628:68197). Times are minutes before now. */
export function agentHomeAt(
  now: number,
): Pick<AgentHomeData, "signedInAt" | "waiting" | "toReturn" | "handled" | "summaries"> {
  const at = (minutes: number) => new Date(now + minutes * 60_000).toISOString();
  return {
    signedInAt: at(-214),
    waiting: [
      {
        id: "w1",
        name: "Mansour Alharthy",
        channel: "whatsapp",
        text: "Still waiting on the refund you promised last week.",
        since: at(-12),
        due: at(2.5),
      },
      {
        id: "w2",
        name: "Hessa Aldosari",
        channel: "instagram",
        text: "Can I change the delivery date to Thursday?",
        since: at(-9),
        due: at(4.5),
      },
      {
        id: "w3",
        name: "Tariq Binsaleh",
        channel: "webchat",
        text: "The line keeps dropping on outbound calls.",
        since: at(-7),
        due: at(6.5),
      },
      {
        id: "w4",
        name: "Layan Alghamdi",
        channel: "whatsapp",
        text: "Thanks, one more thing about my invoice.",
        since: at(-5),
        due: at(18.5),
      },
    ],
    toReturn: [
      { id: "r1", kind: "missed", phone: "+966554182207", at: at(-42) },
      { id: "r2", kind: "missed", phone: "+966509927413", at: at(-85) },
      {
        id: "r3",
        kind: "voicemail",
        name: "Nawaf Alotaibi",
        phone: "+966537710986",
        at: at(-96),
        seconds: 38,
      },
    ],
    handled: { calls: 11, chats: 16, handleTime: 258 },
    summaries: [
      { id: "s1", who: "Mansour Alharthy", seconds: 252, about: "Refund escalation", ready: true },
      { id: "s2", who: "Reem Alshammari", seconds: 168, about: "Plan upgrade", ready: true },
      { id: "s3", who: "+966537710986", seconds: 65, about: "Wrong number", ready: false },
    ],
  };
}
