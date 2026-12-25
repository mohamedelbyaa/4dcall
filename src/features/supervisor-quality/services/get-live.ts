import type { OrgViewer } from "@/features/organization";
import {
  answeredToday,
  callsAt,
  hoursOf,
  loadOf,
  risksAt,
  unansweredByTeam,
  waitingAt,
} from "../data/live";
import type { LiveData } from "../lib/live";
import { getAgents } from "./get-agents";

// Stand-in for the live connection. The real one pushes changes; screens only read this shape. It
// carries only the queues, agents and calls this user may see, like getAgents.

export async function getLive(viewer?: OrgViewer): Promise<LiveData> {
  const data = await getAgents(viewer);
  if (data.access === "none") return data;
  const { now, queues, teams } = data;
  const state = new Map(data.live.map((a) => [a.id, a.state]));
  const queueIds = new Set(queues.map((q) => q.id));
  const statusFor = (id: string) => data.details.find((d) => d.id === id)?.statusFor ?? 0;
  const sum = (list: number[]) => list.reduce((total, n) => total + n, 0);
  const total = sum(Object.values(answeredToday));
  const own = sum(queues.map((q) => answeredToday[q.id] ?? 0));
  return {
    ...data,
    calls: callsAt(now, statusFor).filter((c) => state.get(c.agentId) === "onCall"),
    waiting: waitingAt(now, queues),
    atRisk: risksAt(now, teams),
    unanswered: sum(teams.map((name) => unansweredByTeam[name] ?? 0)),
    hours: hoursOf(own / total),
    answered: Object.fromEntries(Object.entries(answeredToday).filter(([id]) => queueIds.has(id))),
    loads: Object.fromEntries(
      data.details.map((d, i) => [
        d.id,
        loadOf(d.id, i, (state.get(d.id) ?? "offline") !== "offline"),
      ]),
    ),
  };
}
