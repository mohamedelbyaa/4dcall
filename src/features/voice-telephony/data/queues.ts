import type {
  AgentState,
  AudioFile,
  Priority,
  Queue,
  QueueAgent,
  QueuesAccess,
} from "../lib/queues";

// Mock data in the shape of the Demo file (627:52463, 627:52675). Read only by services/.
// The design's "Longest idle" and "Skills first" became the two P1 strategies (DEC-RT-003).

export const queuesAccess: QueuesAccess = "manage";
/** The team of a signed-in Supervisor, who sees only its queues. */
export const ownTeam = "Care";

export const teams = ["Care", "Tech support", "Billing", "Sales", "Key accounts"];

export const audio: AudioFile[] = [
  { id: "au-welcome-ar", name: "Welcome loop · Arabic" },
  { id: "au-welcome-en", name: "Welcome loop · English" },
  { id: "au-calm", name: "Calm piano" },
];

const agent = (
  id: string,
  name: string,
  state: AgentState,
  skills = "Arabic, English",
): QueueAgent => ({ id: `ag-${id}`, name, state, skills: skills.split(", ") });

export const agents: QueueAgent[] = [
  agent("nora", "Nora Alshehri", "onCall", "Arabic, English, Billing"),
  agent("ahmed", "Ahmed Alharbi", "available"),
  agent("reem", "Reem Alqahtani", "available"),
  agent("sara", "Sara Alotaibi", "available", "Arabic, English, Refunds"),
  agent("lina", "Lina Alzahrani", "break", "Arabic"),
  agent("fahad", "Fahad Alshammari", "offline"),
  agent("khalid", "Khalid Almutairi", "available"),
  agent("huda", "Huda Aldosari", "onCall", "Arabic, Refunds"),
  agent("omar", "Omar Alghamdi", "available"),
  agent("maha", "Maha Alanazi", "offline", "Arabic"),
  agent("yousef", "Yousef Alsubaie", "available", "Arabic, English, Technical"),
  agent("dana", "Dana Alrashid", "offline", "English, Technical"),
  agent("bader", "Bader Alenezi", "busy", "Arabic, Technical"),
  agent("latifa", "Latifa Alhamad", "offline"),
  agent("majed", "Majed Alomari", "available", "Arabic, Sales"),
  agent("abeer", "Abeer Alshahrani", "available", "Arabic, English, Sales"),
  agent("turki", "Turki Aljohani", "away", "Arabic, Sales"),
  agent("salma", "Salma Alharthi", "available", "Arabic, English, Billing"),
  agent("nasser", "Nasser Alqarni", "offline", "Arabic, Billing"),
  agent("ghada", "Ghada Almalki", "available", "Arabic, English"),
];

/** "nora1 ahmed2" → members with their priority. */
const members = (list: string) =>
  list.split(" ").map((m) => ({
    agentId: `ag-${m.slice(0, -1)}`,
    priority: m.slice(-1) as Priority,
  }));

type Seed = Pick<Queue, "id" | "name" | "team" | "channels"> & {
  members: string;
  rules: Pick<Queue["rules"], "strategy" | "overflow">;
  live: [
    health: Queue["live"]["health"],
    waiting: number,
    longestWait: number,
    serviceLevel: number,
    abandonRate: number,
    avgWait: number,
  ];
};

const seeds: Seed[] = [
  {
    id: "support-ar",
    name: "Support · AR",
    team: "Care",
    channels: ["voice", "whatsapp"],
    members:
      "nora1 ahmed1 reem1 sara2 lina2 fahad3 khalid2 huda2 omar2 maha3 yousef3 dana3 bader3 latifa3",
    rules: { strategy: "roundRobin", overflow: "support-en" },
    live: ["healthy", 2, 18, 94, 3.1, 22],
  },
  {
    id: "support-en",
    name: "Support · EN",
    team: "Tech support",
    channels: ["voice", "webchat"],
    members: "yousef1 dana1 bader2 ahmed2 reem3 ghada2",
    rules: { strategy: "roundRobin", overflow: "support-ar" },
    live: ["healthy", 1, 12, 91, 3.8, 19],
  },
  {
    id: "billing",
    name: "Billing",
    team: "Billing",
    channels: ["voice", "whatsapp"],
    members: "salma1 nasser1 nora2 huda3",
    rules: { strategy: "roundRobin", overflow: "voicemail" },
    live: ["understaffed", 5, 252, 78, 9.4, 96],
  },
  {
    id: "sales-voice",
    name: "Sales · voice",
    team: "Sales",
    channels: ["voice"],
    members: "majed1 abeer1 turki2 omar3 ghada3",
    rules: { strategy: "ringAll", overflow: "voicemail" },
    live: ["healthy", 0, 0, 96, 1.9, 11],
  },
  {
    id: "sales-whatsapp",
    name: "Sales · WhatsApp",
    team: "Sales",
    channels: ["whatsapp"],
    members: "abeer1 majed2 turki2 ghada3",
    rules: { strategy: "roundRobin", overflow: "sales-voice" },
    live: ["healthy", 1, 25, 92, 2.6, 24],
  },
  {
    id: "key-accounts",
    name: "Key accounts",
    team: "Key accounts",
    channels: ["voice", "whatsapp"],
    members: "reem1 nora1 khalid2 salma2 abeer3 ahmed3",
    rules: { strategy: "ringAll", overflow: "support-ar" },
    live: ["healthy", 0, 0, 99, 0.8, 8],
  },
  {
    id: "web-chat",
    name: "Web chat",
    team: "Care",
    channels: ["webchat"],
    members: "sara1 latifa2 maha2",
    rules: { strategy: "roundRobin", overflow: "support-ar" },
    live: ["fewAgents", 2, 65, 83, 6.2, 48],
  },
];

export const queues: Queue[] = seeds.map(({ live, rules, ...q }) => {
  const [health, waiting, longestWait, serviceLevel, abandonRate, avgWait] = live;
  return {
    ...q,
    hours: { open: "08:00", close: "22:00" },
    members: members(q.members),
    rules: {
      ringTime: 20,
      wrapUpTime: 30,
      maxWait: 90,
      holdAudio: "au-welcome-ar",
      ifNobodyOnline: "voicemail",
      ...rules,
    },
    paused: false,
    live: { health, waiting, longestWait, serviceLevel, serviceTarget: 90, abandonRate, avgWait },
  };
});

/** Across all queues today. Not the average of the queues: busy ones weigh more. */
export const serviceLevel = 92;
/** The same for the supervisor's own team. The API works it out from calls, not by averaging queues. */
export const ownTeamServiceLevel = 91;
