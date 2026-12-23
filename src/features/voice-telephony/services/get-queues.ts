import {
  agents,
  audio,
  ownTeam,
  ownTeamServiceLevel,
  queues,
  queuesAccess,
  serviceLevel,
  teams,
} from "../data/queues";
import type { QueueDetailData, QueuesAccess, QueuesData } from "../lib/queues";

// Stand-in for the queues API (reads). The real calls run on the server, check the role, and
// return only the queues this user may see.

const visible = (access: QueuesAccess) =>
  access === "members" ? queues.filter((q) => q.team === ownTeam) : queues;

const names = queues.map(({ id, name }) => ({ id, name }));

/** Async so the route shows its loading state like it will with real data. */
export async function getQueues(access: QueuesAccess = queuesAccess): Promise<QueuesData> {
  if (access === "none") return { access };
  return {
    access,
    queues: visible(access),
    agents,
    audio,
    names,
    teams,
    serviceLevel: access === "members" ? ownTeamServiceLevel : serviceLevel,
  };
}

export async function getQueue(
  id: string,
  access: QueuesAccess = queuesAccess,
): Promise<QueueDetailData> {
  if (access === "none") return { access, id };
  const queue = visible(access).find((q) => q.id === id) ?? null;
  return { access, id, queue, names, agents, audio };
}
