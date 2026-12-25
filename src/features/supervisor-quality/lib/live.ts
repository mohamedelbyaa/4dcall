import type { Queue } from "@/features/voice-telephony";
import type { AgentChannel, AgentsContext, Agent } from "./types";
import { isWorking } from "./agents";

// Live & Monitor (MOD-07, sitemap 8.x). Real time only: history belongs to Analytics (MOD-08).

export const monitorModes = ["listen", "whisper", "barge"] as const;
export type MonitorMode = (typeof monitorModes)[number];

export const forcedStates = ["available", "break", "offline"] as const;
/** The states a supervisor can put an agent in. */
export type ForcedState = (typeof forcedStates)[number];

/** A state set by a supervisor. `later` = the agent was on a call, so it starts after it. */
export interface StateChange {
  state: ForcedState;
  reason: string;
  at: string;
  later: boolean;
}

export interface LiveCall {
  id: string;
  agentId: string;
  customer: string;
  queueId: string;
  startedAt: string;
  sentiment: "positive" | "neutral" | "negative";
  recording: boolean;
  /** `at` = seconds into the call. */
  transcript: { by: "customer" | "agent"; at: number; text: string }[];
}

export interface Waiting {
  id: string;
  customer: string;
  queueId: string;
  channel: AgentChannel;
  since: string;
}

export interface SlaRisk {
  id: string;
  contact: string;
  channel: AgentChannel;
  since: string;
  due: string;
  /** Null = unassigned. */
  assignee: string | null;
}

/** Calls and messages of one hour. */
export interface HourCount {
  hour: number;
  inbound: number;
  answered: number;
}

export type LiveData =
  | { access: "none" }
  | (AgentsContext & {
      calls: LiveCall[];
      waiting: Waiting[];
      /** First reply due within 10 minutes. */
      atRisk: SlaRisk[];
      /** Messages waiting for a reply, at risk or not. */
      unanswered: number;
      hours: HourCount[];
      /** Calls answered today, by queue. */
      answered: Record<string, number>;
      /** Work of each agent, by person id. */
      loads: Record<string, { calls: number; chats: number }>;
    });

export type LoadedLive = Exclude<LiveData, { access: "none" }>;

/** Five or more waiting needs somebody to act. */
const CROWDED = 5;
/** Free for this long without work: worth a check (17.1b). */
export const IDLE_SECONDS = 15 * 60;

const percent = (part: number, whole: number) => (whole ? (part / whole) * 100 : null);

/** Headline numbers over some queues (docs/09_metric_definitions.md). Null = no calls yet. */
export function queueTotals(queues: Queue[], answeredBy: Record<string, number>) {
  let answered = 0;
  let abandoned = 0;
  let inTime = 0;
  let waited = 0;
  for (const { id, live } of queues) {
    const count = answeredBy[id] ?? 0;
    const lost = live.abandonRate ?? 0;
    answered += count;
    abandoned += (count * lost) / (100 - lost);
    inTime += (count * (live.serviceLevel ?? 0)) / 100;
    waited += count * (live.avgWait ?? 0);
  }
  abandoned = Math.round(abandoned);
  const abandonRate = percent(abandoned, answered + abandoned);
  return {
    waiting: queues.reduce((sum, q) => sum + q.live.waiting, 0),
    longest: Math.max(0, ...queues.map((q) => q.live.longestWait)),
    serviceLevel: percent(inTime, answered),
    target: queues[0]?.live.serviceTarget ?? null,
    answered,
    answerRate: abandonRate === null ? null : 100 - abandonRate,
    abandoned,
    abandonRate,
    avgWait: answered ? waited / answered : null,
  };
}

/** The queue that needs help first, if any does. */
export const crowdedQueue = (queues: Queue[]): Queue | undefined =>
  queues
    .filter((q) => !q.paused && q.live.waiting >= CROWDED)
    .sort((a, b) => b.live.longestWait - a.live.longestWait)[0];

export function presence(agents: LiveAgent[]) {
  const online = agents.filter((a) => isWorking(a.status));
  const inState = (s: Agent["status"]) => online.filter((a) => a.status === s);
  const breaks = inState("break");
  const calls = inState("onCall");
  return {
    total: agents.length,
    online: online.length,
    available: inState("available").length,
    onCall: calls.length,
    avgCall: calls.length ? calls.reduce((sum, a) => sum + a.seconds, 0) / calls.length : null,
    onBreak: breaks.length,
    longestBreak: Math.max(0, ...breaks.map((a) => a.seconds)),
    idle: inState("available")
      .filter((a) => a.seconds > IDLE_SECONDS)
      .sort((a, b) => b.seconds - a.seconds),
  };
}

/** An agent with how long they have been in their state, and what a supervisor asked for next. */
export type LiveAgent = Agent & { seconds: number; next?: ForcedState };

/** Applies what a supervisor changed. `now` moves on, `loadedAt` is when the states were read. */
export function liveAgents(
  agents: Agent[],
  changes: Record<string, StateChange>,
  now: number,
  loadedAt: number,
): LiveAgent[] {
  const passed = Math.max(0, Math.floor((now - loadedAt) / 1000));
  return agents
    .filter((a) => a.status !== "deactivated" && a.status !== "invited")
    .map((a) => {
      const seconds = a.details.statusFor + passed;
      const change = changes[a.id];
      if (!change) return { ...a, seconds };
      if (change.later) return { ...a, seconds, next: change.state };
      return {
        ...a,
        status: change.state,
        seconds: Math.max(0, Math.floor((now - Date.parse(change.at)) / 1000)),
      };
    });
}

/** Seconds since an instant, never negative. */
export const secondsSince = (iso: string, now: number) =>
  Math.max(0, Math.floor((now - Date.parse(iso)) / 1000));
