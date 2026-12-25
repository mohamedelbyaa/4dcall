import { logLive, type Person } from "@/features/organization";
import type { ForcedState, LiveCall, MonitorMode } from "../lib/live";
import { useAgentsStore } from "../lib/store";

// Stand-in for the live actions. The telephony provider isn't chosen yet (D-007), so no sound
// plays. The real calls check the role and the team again; every one is in the audit log.

const store = useAgentsStore;
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const actions = {
  listen: "liveListened",
  whisper: "liveWhispered",
  barge: "liveBarged",
} as const satisfies Record<MonitorMode, string>;

type Named = Pick<Person, "id" | "name">;

/** Joins the call, or changes how this user is in it. One call at a time. */
export async function monitorCall(call: LiveCall, agent: Named, mode: MonitorMode) {
  await wait(400);
  logLive(actions[mode], agent, call.customer);
  store.setState({ monitoring: { callId: call.id, mode, at: new Date().toISOString() } });
}

export const leaveCall = () => store.setState({ monitoring: null });

/** An agent on a call keeps it: the new state starts after it. */
export async function changeAgentState(
  agent: Named,
  state: ForcedState,
  reason: string,
  onCall: boolean,
) {
  await wait(500);
  logLive("agentStateChanged", agent, reason);
  store.setState((s) => ({
    states: {
      ...s.states,
      [agent.id]: { state, reason, at: new Date().toISOString(), later: onCall },
    },
  }));
}
