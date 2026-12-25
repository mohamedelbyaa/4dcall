import { getPeople, type OrgViewer } from "@/features/organization";
import { getQueues } from "@/features/voice-telephony";
import { details, reportOf } from "../data/agents";
import type { AgentData, AgentsData } from "../lib/types";

// Stand-in for the agents API (reads). The real calls run on the server, check the role, and return
// only the agents this user may see: everyone for an Owner or Admin, the own team for a Supervisor.

export async function getAgents(viewer?: OrgViewer): Promise<AgentsData> {
  const org = await getPeople(viewer);
  if (org.access === "none") return { access: "none" };
  const voice = await getQueues(org.access === "manage" ? "manage" : "members");
  const visible = new Set(org.people.map((p) => p.id));
  const { access, people, teams, seats, timeZone, now } = org;
  return {
    access,
    viewer: org.viewer,
    people,
    teams,
    seats,
    timeZone,
    now,
    details: details.filter((d) => visible.has(d.id)),
    queues: voice.access === "none" ? [] : voice.queues,
    live: voice.access === "none" ? [] : voice.agents.filter((a) => visible.has(a.id)),
  };
}

export async function getAgent(id: string, viewer?: OrgViewer): Promise<AgentData> {
  const data = await getAgents(viewer);
  if (data.access === "none") return { access: "none", id };
  const own = data.details.find((d) => d.id === id);
  const onCall = data.live.some((a) => a.id === id && a.state === "onCall");
  return { ...data, id, report: own ? reportOf(own, data.now, onCall) : null };
}
