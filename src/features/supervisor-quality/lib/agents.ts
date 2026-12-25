import type { Person } from "@/features/organization";
import type { Queue, QueueAgent } from "@/features/voice-telephony";
import type {
  Agent,
  AgentChannel,
  AgentDetails,
  AgentDraft,
  AgentStatus,
  ShiftDay,
  Week,
} from "./types";

/** Joins the person, their work settings, live state and queues. Only agents: others take no seat. */
export function toAgents(
  people: Person[],
  details: AgentDetails[],
  queues: Queue[],
  live: QueueAgent[],
): Agent[] {
  const detailsOf = new Map(details.map((d) => [d.id, d]));
  const stateOf = new Map(live.map((a) => [a.id, a.state]));
  return people.flatMap((person) => {
    if (person.role !== "agent") return [];
    const own = detailsOf.get(person.id);
    if (!own) return [];
    const status: AgentStatus =
      person.status === "active" ? (stateOf.get(person.id) ?? "offline") : person.status;
    return {
      id: person.id,
      person,
      details: own,
      status,
      queues: queues.filter((q) => q.members.some((m) => m.agentId === person.id)),
    };
  });
}

export const isWorking = (s: AgentStatus) =>
  s !== "offline" && s !== "invited" && s !== "deactivated";

/** Takes work but sits in no queue, so nothing ever reaches them. */
export const isUnrouted = (a: Agent) => a.status !== "deactivated" && a.queues.length === 0;

export interface AgentFilters {
  q: string;
  team: string | null;
  status: AgentStatus | null;
  /** Queue id, or NO_QUEUE. */
  queue: string | null;
  skill: string | null;
}
export const NO_QUEUE = "none";

/** Newest activity first; people who never signed in go last. */
export function filterAgents(agents: Agent[], f: AgentFilters): Agent[] {
  const text = f.q.trim().toLowerCase();
  return agents
    .filter(
      (a) =>
        `${a.person.name} ${a.person.email} ${a.details.ext}`.toLowerCase().includes(text) &&
        (!f.team || a.person.team === f.team) &&
        (!f.status || a.status === f.status) &&
        (!f.queue ||
          (f.queue === NO_QUEUE ? isUnrouted(a) : a.queues.some((q) => q.id === f.queue))) &&
        (!f.skill || a.details.routing.skills.some((s) => s.name === f.skill)),
    )
    .sort((a, b) => (b.person.lastActiveAt ?? "").localeCompare(a.person.lastActiveAt ?? ""));
}

export function agentStats(agents: Agent[]) {
  const active = agents.filter((a) => a.status !== "deactivated");
  const rated = active.flatMap((a) => a.details.csat ?? []);
  return {
    total: active.length,
    online: active.filter((a) => isWorking(a.status)).length,
    onCall: active.filter((a) => a.status === "onCall").length,
    busy: active.filter((a) => a.status === "busy").length,
    csat: rated.length ? rated.reduce((sum, n) => sum + n, 0) / rated.length : null,
    unrouted: active.filter(isUnrouted).length,
  };
}

/** The agent's queues that carry this channel. */
export const queuesOn = (agent: Pick<Agent, "queues">, channel: AgentChannel) =>
  agent.queues.filter((q) => (q.channels as string[]).includes(channel));

/** 485 → "08:05". */
export const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/** Paid time of a day: breaks belong to the shift, being late doesn't. */
export const workedMinutes = (day: ShiftDay) =>
  day.parts.reduce((sum, p) => sum + (p.kind === "late" ? 0 : p.to - p.from), 0);
export const plannedMinutes = (day: ShiftDay) => (day.shift ? day.shift.to - day.shift.from : 0);
export const lateMinutes = (day: ShiftDay) =>
  day.parts.reduce((sum, p) => sum + (p.kind === "late" ? p.to - p.from : 0), 0);

export function weekTotals(weeks: Record<Week, ShiftDay[]>) {
  const days = weeks.this;
  return {
    planned: days.reduce((sum, d) => sum + plannedMinutes(d), 0),
    shifts: days.filter((d) => d.shift).length,
    worked: days.reduce((sum, d) => sum + workedMinutes(d), 0),
  };
}

/** What still blocks each step of "Add agent". Empty = go on. */
export function draftProblems(d: AgentDraft, ok: { email: boolean; mobile: boolean }) {
  return {
    details: [
      ...(d.name.trim() ? [] : (["name"] as const)),
      ...(ok.email ? [] : (["email"] as const)),
      ...(d.mobile.trim() && !ok.mobile ? (["mobile"] as const) : []),
      ...(d.role !== "admin" && !d.team ? (["team"] as const) : []),
    ],
    // Without a queue no work ever reaches an agent.
    routing: d.role === "agent" && d.queueIds.length === 0 ? (["queue"] as const) : [],
  };
}
