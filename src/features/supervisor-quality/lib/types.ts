import type { OrgViewer, Person } from "@/features/organization";
import type { Queue, QueueAgent } from "@/features/voice-telephony";

// Agents (MOD-07, sitemap 17.x). Screens depend only on these types; the mock behind services/ is
// replaced by the API client later. Sign-in, role and team belong to Organization; queue members
// belong to Voice & telephony. What is left of an agent lives here.

export const agentChannels = ["voice", "whatsapp", "instagram", "messenger", "webchat"] as const;
export type AgentChannel = (typeof agentChannels)[number];

export const agentStatuses = [
  "available",
  "onCall",
  "busy",
  "break",
  "away",
  "offline",
  "invited",
  "deactivated",
] as const;
export type AgentStatus = (typeof agentStatuses)[number];

export const skillLevels = ["basic", "good", "expert", "native"] as const;
export type SkillLevel = (typeof skillLevels)[number];
export const skillNames = ["Arabic", "English", "Billing", "Refunds", "Technical", "Sales"];

export interface Skill {
  name: string;
  level: SkillLevel;
  /** Null = the system, when the account was made. */
  setBy: string | null;
  /** ISO. */
  since: string;
}

export const chatLimits = [1, 2, 3, 4, 5] as const;
export const answerTimes = [10, 15, 20, 30, 45] as const;
export const acceptTimes = [0, 3, 5, 10] as const;
export const missedActions = ["queue", "voicemail"] as const;
export const offlineActions = ["next", "voicemail"] as const;

/** How work reaches the agent. */
export interface Routing {
  /** Voice takes one call at a time, so its limit is always 1. */
  channels: Record<AgentChannel, { on: boolean; limit: number }>;
  /** Messages from all channels together. */
  maxChats: number;
  skills: Skill[];
  /** Seconds. 0 = never by itself. */
  autoAccept: number;
  noAnswer: number;
  onMissed: (typeof missedActions)[number];
  ifOffline: (typeof offlineActions)[number];
  overflow: boolean;
  campaigns: boolean;
}

/** Where the agent can work from. */
export const workplaces = ["browser", "mobile", "deskPhone", "officeOnly"] as const;
export type Workplace = (typeof workplaces)[number];

/** What this module keeps about an agent, by the person's id. */
export interface AgentDetails {
  id: string;
  ext: string;
  jobTitle: string;
  /** What customers see. Empty = the full name. */
  publicName?: string;
  /** E.164. */
  mobile?: string;
  routing: Routing;
  workplaces: Workplace[];
  /** Last 30 days, 1 to 5. Null = no replies yet. */
  csat: number | null;
  openTickets: number;
  /** Seconds in the current status. */
  statusFor: number;
}

/** One line of the list: the three sources together. */
export interface Agent {
  id: string;
  person: Person;
  details: AgentDetails;
  status: AgentStatus;
  queues: Pick<Queue, "id" | "name" | "channels">[];
}

export interface AgentsContext {
  /** view = a Supervisor, own team only. */
  access: "manage" | "view";
  viewer: OrgViewer;
  timeZone: string;
  now: number;
  people: Person[];
  details: AgentDetails[];
  queues: Queue[];
  /** Live state of the agents, from the call engine. */
  live: QueueAgent[];
  teams: string[];
  seats: number;
}

export type AgentsData = { access: "none" } | AgentsContext;

export const periods = ["7", "30", "90"] as const;
export type Period = (typeof periods)[number];

/** A number and how it moved since the period before. */
export interface Trend {
  value: number;
  change: number;
}

export interface ChannelStats {
  channel: AgentChannel;
  handled: number;
  /** Seconds to answer a call, or to the first reply. */
  speed: number;
  handleTime: number;
  /** 0–100. */
  fixedFirst: number;
  csat: number;
}

export interface Performance {
  channels: ChannelStats[];
  total: Trend;
  ticketsClosed: Trend;
  fixedFirst: Trend;
  csat: number;
  teamCsat: number;
  qa: { score: number; reviews: number; parts: Record<QaPart, number> };
  voice: {
    offered: number;
    answered: number;
    missed: Trend;
    outbound: number;
    talkTime: number;
    holdTime: Trend;
    wrapUp: number;
    transfers: number;
  };
  messaging: {
    handled: Trend;
    atOnce: number;
    sent: number;
    templates: number;
    stopped: number;
    reopened: Trend;
    firstReply: number;
  };
  tickets: {
    created: number;
    reopened: number;
    overdue: number;
    /** Minutes. */
    timeToClose: number;
    withinSla: number;
    weeks: { from: string; to: string; closed: number; created: number }[];
  };
  sentiment: { score: Trend; positive: Trend; neutral: number; negative: Trend };
}

export const qaParts = ["greeting", "understood", "answer", "tone", "closing"] as const;
export type QaPart = (typeof qaParts)[number];

export const timeUses = ["available", "calls", "chats", "break", "wrapUp"] as const;
export type TimeUse = (typeof timeUses)[number];

export interface Today {
  answered: number;
  missed: number;
  channels: Record<AgentChannel, number>;
  firstReply: number;
  ticketsClosed: number;
  csat7: Trend;
  sla: Trend;
  /** Minutes. */
  time: Record<TimeUse, number>;
  signedInAt: string;
}

export interface OpenTicket {
  number: string;
  subject: string;
  priority: "low" | "medium" | "high";
  /** ISO. */
  due: string;
}

export interface Topic {
  name: string;
  count: number;
  csat: number;
  handleTime: number;
  trend: "rising" | "steady" | "falling";
}

export interface Shift {
  name: string;
  /** Minutes after midnight. */
  from: number;
  to: number;
}

export interface WorkedPart {
  kind: "worked" | "break" | "late";
  from: number;
  to: number;
}

export interface ShiftDay {
  /** YYYY-MM-DD. */
  date: string;
  /** Null = day off. */
  shift: Shift | null;
  /** What happened. Empty until the day comes. */
  parts: WorkedPart[];
  /** Break minutes the shift includes. */
  breaks: number;
}

export const weeks = ["last", "this", "next"] as const;
export type Week = (typeof weeks)[number];

export const leaveKinds = ["annual", "sick", "personal"] as const;
export type LeaveKind = (typeof leaveKinds)[number];

export interface Schedule {
  weeks: Record<Week, ShiftDay[]>;
  adherence: number;
  teamAdherence: number;
  timeOff: {
    id: string;
    kind: LeaveKind;
    from: string;
    to: string;
    status: "approved" | "waiting" | "taken";
  }[];
  balance: Record<LeaveKind, { left: number; total: number }>;
  pattern: { name: string; from: number; to: number; since: string; overtime: number };
}

export const activityGroups = ["calls", "chats", "tickets", "status", "account"] as const;
export type ActivityGroup = (typeof activityGroups)[number];

export type ActivityKind =
  | "onCall"
  | "missedCall"
  | "callReviewed"
  | "ticketClosed"
  | "ticketCreated"
  | "chatEnded"
  | "chatReplied"
  | "chatTransferred"
  | "backFromBreak"
  | "signedIn"
  | "signedOut"
  | "limitChanged"
  | "skillAdded"
  | "shiftSet"
  | "passwordReset";

export interface Activity {
  id: string;
  at: string;
  kind: ActivityKind;
  group: ActivityGroup;
  channel?: AgentChannel;
  /** The customer, ticket or setting. */
  subject?: string;
  /** Facts of the line, by the names its message uses. */
  facts: Record<string, string | number>;
  /** Who did it, when it wasn't the agent. */
  by?: string;
}

export interface AgentReport {
  today: Today;
  week: { date: string; count: number }[];
  csatTrend: { agent: number; team: number }[];
  topics: Topic[];
  performance: Record<Period, Performance>;
  openTickets: OpenTicket[];
  schedule: Schedule;
  activity: Activity[];
}

export type AgentData =
  | { access: "none"; id: string }
  | (AgentsContext & {
      id: string;
      /** Null = never worked here yet, or not visible to this user. */
      report: AgentReport | null;
    });

export interface AgentDraft {
  name: string;
  publicName: string;
  email: string;
  /** As typed. */
  mobile: string;
  jobTitle: string;
  role: "agent" | "supervisor" | "admin";
  team: string;
  routing: Routing;
  queueIds: string[];
  workplaces: Workplace[];
}
