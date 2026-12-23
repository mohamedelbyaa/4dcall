// Queues (MOD-03, sitemap 11.9; the page lives under Organization). Screens depend only on these
// types; the mock behind services/ is replaced by the API client later.

/** The only strategies in P1 (DEC-RT-003). */
export const strategies = ["ringAll", "roundRobin"] as const;
export type Strategy = (typeof strategies)[number];

export const queueChannels = ["voice", "whatsapp", "webchat"] as const;
export type QueueChannel = (typeof queueChannels)[number];

export const queueStatuses = ["healthy", "fewAgents", "understaffed", "paused"] as const;
export type QueueStatus = (typeof queueStatuses)[number];

export type AgentState = "available" | "onCall" | "busy" | "break" | "away" | "offline";

export interface QueueAgent {
  id: string;
  name: string;
  skills: string[];
  state: AgentState;
}

export const priorities = ["1", "2", "3"] as const;
/** 1 gets the next call first. */
export type Priority = (typeof priorities)[number];

export interface QueueMember {
  agentId: string;
  priority: Priority;
}

export const VOICEMAIL = "voicemail";
/** Where a call goes when the queue can't take it: voicemail or another queue's id. */
export type Destination = typeof VOICEMAIL | (string & {});

export const ringTimes = [10, 15, 20, 30, 45] as const;
export const wrapUpTimes = [0, 15, 30, 60, 120] as const;
export const maxWaits = [30, 60, 90, 120, 180, 300] as const;

export interface QueueRules {
  strategy: Strategy;
  /** Seconds. */
  ringTime: number;
  wrapUpTime: number;
  maxWait: number;
  /** Id of an audio file. */
  holdAudio: string;
  overflow: Destination;
  ifNobodyOnline: Destination;
}

export interface Queue {
  id: string;
  name: string;
  team: string;
  channels: QueueChannel[];
  /** "08:00", organization time. */
  hours: { open: string; close: string };
  members: QueueMember[];
  rules: QueueRules;
  paused: boolean;
  /** Measured by the server (docs/09_metric_definitions.md). */
  live: {
    health: Exclude<QueueStatus, "paused">;
    waiting: number;
    longestWait: number;
    /** 0–100. null = no calls yet. */
    serviceLevel: number | null;
    serviceTarget: number;
    abandonRate: number | null;
    avgWait: number | null;
  };
}

/** Owner and Admin: everything. Supervisor: own team's queues, members only (docs/29). */
export type QueuesAccess = "manage" | "members" | "none";

export interface AudioFile {
  id: string;
  name: string;
}

/** All a user may know about a queue they can't open: enough for the overflow menus. */
export type QueueName = Pick<Queue, "id" | "name">;

interface QueuesContext {
  access: "manage" | "members";
  /** Every agent this user can add to a queue. */
  agents: QueueAgent[];
  audio: AudioFile[];
  /** Every queue of the organization, for the overflow menus. */
  names: QueueName[];
}

export type QueuesData =
  | { access: "none" }
  | (QueuesContext & {
      queues: Queue[];
      teams: string[];
      /** Across all queues today, 0–100. */
      serviceLevel: number;
    });

export type QueueDetailData =
  | { access: "none"; id: string }
  | (QueuesContext & {
      id: string;
      /** null = no such queue, or not visible to this user. */
      queue: Queue | null;
    });

export interface QueueInput {
  name: string;
  team: string;
  channels: QueueChannel[];
  strategy: Strategy;
  overflow: Destination;
}

export interface QueuePatch {
  members?: QueueMember[];
  rules?: Partial<QueueRules>;
  paused?: boolean;
}

export type CreateQueueResult = { ok: true; queue: Queue } | { ok: false; reason: "nameTaken" };

export function queueStatusOf(q: Queue): QueueStatus {
  if (q.paused) return "paused";
  return q.members.length === 0 ? "understaffed" : q.live.health;
}

/** null = no filter. These names are the page's URL parameters. */
export interface QueueFilters {
  q: string;
  team: string | null;
  channel: QueueChannel | null;
  status: QueueStatus | null;
  strategy: Strategy | null;
}

/** The matching queues, the most people waiting first. */
export function filterQueues(queues: Queue[], f: QueueFilters): Queue[] {
  const text = f.q.trim().toLowerCase();
  return queues
    .filter(
      (q) =>
        (!f.team || q.team === f.team) &&
        (!f.channel || q.channels.includes(f.channel)) &&
        (!f.status || queueStatusOf(q) === f.status) &&
        (!f.strategy || q.rules.strategy === f.strategy) &&
        `${q.name} ${q.team}`.toLowerCase().includes(text),
    )
    .sort((a, b) => b.live.waiting - a.live.waiting);
}

export function queueStats(queues: Queue[]) {
  return {
    total: queues.length,
    teams: new Set(queues.map((q) => q.team)).size,
    agents: new Set(queues.flatMap((q) => q.members.map((m) => m.agentId))).size,
    waiting: queues.reduce((sum, q) => sum + q.live.waiting, 0),
    longestWait: Math.max(0, ...queues.map((q) => q.live.longestWait)),
    short: queues.filter((q) => ["fewAgents", "understaffed"].includes(queueStatusOf(q))),
  };
}

export interface MemberRow extends QueueMember {
  agent: QueueAgent;
}

/** Members with their agent, the first to get a call on top. */
export function memberRows(members: QueueMember[], agents: QueueAgent[]): MemberRow[] {
  const byId = new Map(agents.map((a) => [a.id, a]));
  return members
    .flatMap((m) => {
      const agent = byId.get(m.agentId);
      return agent ? [{ ...m, agent }] : [];
    })
    .sort((a, b) => a.priority.localeCompare(b.priority));
}

export const isOnline = (a: QueueAgent) => a.state !== "offline";

/** Adds agents that aren't members yet, with the middle priority. */
export function addMembers(members: QueueMember[], agentIds: string[]): QueueMember[] {
  const known = new Set(members.map((m) => m.agentId));
  const added = agentIds.filter((id) => !known.has(id));
  return [...members, ...added.map((agentId): QueueMember => ({ agentId, priority: "2" }))];
}
