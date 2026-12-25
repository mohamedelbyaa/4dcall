import type { Queue } from "@/features/voice-telephony";
import type { HourCount, LiveCall, SlaRisk, Waiting } from "../lib/live";
import type { AgentChannel } from "../lib/types";

// Mock data in the shape of the Demo file (628:46139 – 628:46457, 628:67992). Read only by services/.

const ago = (now: number, seconds: number) => new Date(now - seconds * 1000).toISOString();

type CallSeed = Omit<LiveCall, "id" | "startedAt">;

/** One per agent who is on a call; it started when their state did. */
const calls: CallSeed[] = [
  {
    agentId: "ag-nora",
    customer: "Mohammed Alqahtani",
    queueId: "support-ar",
    sentiment: "negative",
    recording: true,
    transcript: [
      { by: "customer", at: 161, text: "I have already explained this twice." },
      { by: "agent", at: 168, text: "I understand, and I am sorry. Let me fix it now." },
      { by: "customer", at: 182, text: "Fine. How long will it take?" },
    ],
  },
  {
    agentId: "ag-huda",
    customer: "Hind Alsubaie",
    queueId: "billing",
    sentiment: "neutral",
    recording: true,
    transcript: [
      { by: "agent", at: 418, text: "I can see two charges on the same day." },
      { by: "customer", at: 431, text: "Yes, I only ordered once." },
    ],
  },
  {
    agentId: "ag-sara",
    customer: "Bandar Almutairi",
    queueId: "support-ar",
    sentiment: "positive",
    recording: true,
    transcript: [
      { by: "customer", at: 38, text: "The delivery came today, thank you." },
      { by: "agent", at: 45, text: "Great. Is there anything else I can help with?" },
    ],
  },
  {
    agentId: "ag-reem",
    customer: "Ghada Alzahrani",
    queueId: "key-accounts",
    sentiment: "positive",
    recording: false,
    transcript: [],
  },
];

export const callsAt = (now: number, statusFor: (agentId: string) => number): LiveCall[] =>
  calls.map((c) => ({
    ...c,
    id: `call-${c.agentId}`,
    startedAt: ago(now, statusFor(c.agentId)),
  }));

const customers = [
  "Abdullah Alharthi",
  "Nouf Alotaibi",
  "+966 50 ••• 7413",
  "Sultan Aldosari",
  "Mona Alshehri",
  "+966 55 ••• 2207",
  "Rakan Alghamdi",
  "Lulwah Alqahtani",
  "Saad Almutairi",
  "+966 54 ••• 0986",
  "Amal Alharbi",
];

/** As many people as each queue counts; the first one has waited the longest. */
export function waitingAt(now: number, queues: Queue[]): Waiting[] {
  const list = queues.flatMap((q) =>
    Array.from({ length: q.live.waiting }, (_, i) => ({
      queueId: q.id,
      channel: q.channels[i % q.channels.length] as AgentChannel,
      since: ago(now, Math.round(q.live.longestWait / (i + 1))),
    })),
  );
  return list.map((w, i) => ({ ...w, id: `waiting-${i}`, customer: customers[i % 11] }));
}

const risks: [string, AgentChannel, minutes: number, dueIn: number, string | null, team: string][] =
  [
    ["Mansour Alharthy", "whatsapp", 12, 2, "Nora Alshehri", "Care"],
    ["Hessa Aldosari", "instagram", 9, 4, null, "Care"],
    ["Tariq Binsaleh", "webchat", 7, 6, "Ahmed Alharbi", "Care"],
    ["Layan Alghamdi", "whatsapp", 5, 8, null, "Care"],
  ];
export const risksAt = (now: number, teams: string[]): SlaRisk[] =>
  risks
    .filter((r) => teams.includes(r[5]))
    .map(([contact, channel, waited, dueIn, assignee], i) => ({
      id: `risk-${i}`,
      contact,
      channel,
      since: ago(now, waited * 60),
      due: ago(now, -dueIn * 60),
      assignee,
    }));

export const unansweredByTeam: Record<string, number> = {
  Care: 15,
  "Tech support": 6,
  Billing: 4,
  Sales: 5,
  "Key accounts": 1,
};

export const answeredToday: Record<string, number> = {
  "support-ar": 128,
  "support-en": 64,
  billing: 41,
  "sales-voice": 37,
  "sales-whatsapp": 22,
  "key-accounts": 9,
  "web-chat": 31,
};

const day: [hour: number, inbound: number, answered: number][] = [
  [8, 22, 20],
  [10, 31, 28],
  [12, 42, 37],
  [14, 52, 46],
  [16, 49, 44],
  [18, 58, 52],
  [20, 54, 49],
];
export const hoursOf = (share: number): HourCount[] =>
  day.map(([hour, inbound, answered]) => ({
    hour,
    inbound: Math.round(inbound * share),
    answered: Math.round(answered * share),
  }));

/** Calls today and open chats: the design's numbers first, then the same scale. */
const known: Record<string, [number, number]> = {
  "ag-ahmed": [24, 0],
  "ag-nora": [18, 3],
  "ag-reem": [21, 2],
  "ag-sara": [27, 4],
  "ag-lina": [11, 0],
};
export const loadOf = (id: string, seed: number, working: boolean) => {
  const [calls, chats] = known[id] ?? [9 + ((seed * 7) % 17), seed % 4];
  return working ? { calls, chats } : { calls: 0, chats: 0 };
};
