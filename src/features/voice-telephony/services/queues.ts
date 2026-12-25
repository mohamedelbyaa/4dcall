import { withSaved } from "@/lib/list";
import { audio, queues as serverQueues } from "../data/queues";
import {
  addMembers,
  VOICEMAIL,
  type CreateQueueResult,
  type Queue,
  type QueueInput,
  type QueuePatch,
} from "../lib/queues";
import { useVoiceStore } from "../lib/voice-store";

// Stand-in for the queues API (writes). Changes stay in this browser session. The real calls
// check the role again (a Supervisor may change members only), validate, and write the audit log.

const store = useVoiceStore;
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

const allQueues = () => withSaved(serverQueues, store.getState().queues);
const save = (list: Queue[]) =>
  store.setState((s) => ({
    queues: { ...s.queues, ...Object.fromEntries(list.map((q) => [q.id, q])) },
  }));

/** New queues start with the default rules and no agents. */
export async function createQueue(input: QueueInput): Promise<CreateQueueResult> {
  await wait(500);
  const name = input.name.trim().toLowerCase();
  if (allQueues().some((q) => q.name.toLowerCase() === name))
    return { ok: false, reason: "nameTaken" };
  const { strategy, overflow, ...rest } = input;
  const queue: Queue = {
    ...rest,
    id: `queue-${crypto.randomUUID()}`,
    hours: { open: "08:00", close: "22:00" },
    members: [],
    rules: {
      strategy,
      overflow,
      ringTime: 20,
      wrapUpTime: 30,
      maxWait: 90,
      holdAudio: audio[0].id,
      ifNobodyOnline: VOICEMAIL,
    },
    paused: false,
    live: {
      health: "healthy",
      waiting: 0,
      longestWait: 0,
      serviceLevel: null,
      serviceTarget: 90,
      abandonRate: null,
      avgWait: null,
    },
  };
  save([queue]);
  return { ok: true, queue };
}

/** Changes one or several queues. A queue can't overflow to itself, so that one keeps its own. */
export async function updateQueues(ids: string[], { rules, ...patch }: QueuePatch) {
  await wait(500);
  save(
    allQueues()
      .filter((q) => ids.includes(q.id))
      .map((q) => ({
        ...q,
        ...patch,
        rules: {
          ...q.rules,
          ...rules,
          ...(rules?.overflow === q.id && { overflow: q.rules.overflow }),
        },
      })),
  );
}

export async function addAgents(queueIds: string[], agentIds: string[]) {
  await wait(500);
  save(
    allQueues()
      .filter((q) => queueIds.includes(q.id))
      .map((q) => ({ ...q, members: addMembers(q.members, agentIds) })),
  );
}

/** Puts the agent in exactly these queues, out of the ones in `among`. */
export async function setAgentQueues(agentId: string, queueIds: string[], among: string[]) {
  await wait(500);
  save(
    allQueues()
      .filter((q) => among.includes(q.id))
      .map((q) => ({
        ...q,
        members: queueIds.includes(q.id)
          ? addMembers(q.members, [agentId])
          : q.members.filter((m) => m.agentId !== agentId),
      })),
  );
}
