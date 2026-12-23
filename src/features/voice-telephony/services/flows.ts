import { withSaved } from "@/lib/list";
import { callFlows, editorName, flowRefs } from "../data/flows";
import {
  createNode,
  hasErrors,
  nextVersion,
  publicFlow,
  refsFor,
  validateFlow,
  type Flow,
  type PublishResult,
  type SaveFlowResult,
} from "../lib/flows";
import { useVoiceStore, type FlowEdit } from "../lib/voice-store";

// Stand-in for the call-flows API (writes). Changes stay in this browser session. The real calls
// check the role again (Owner and Admin only), run the same checks before publishing, and write
// the audit log.

const store = useVoiceStore;
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

const allFlows = () => withSaved(callFlows, store.getState().flows);
const taken = (name: string, id?: string) =>
  allFlows().some((f) => f.id !== id && f.name.toLowerCase() === name.trim().toLowerCase());
const save = (flow: Flow) => store.setState((s) => ({ flows: { ...s.flows, [flow.id]: flow } }));
const edited = () => ({ editedBy: editorName, editedAt: new Date().toISOString() });

/** A flow changed in this session, as the numbers API lists it. */
export const toNumberFlow = (flow: Flow) => publicFlow(flow, flowRefs);

/** A new flow has only the incoming call. */
export async function createFlow(name: string): Promise<SaveFlowResult> {
  await wait(500);
  if (taken(name)) return { ok: false, reason: "nameTaken" };
  const flow: Flow = {
    id: `flow-${crypto.randomUUID()}`,
    name: name.trim(),
    draft: [createNode("start", "start")],
    published: null,
    ...edited(),
  };
  save(flow);
  return { ok: true, flow };
}

/** A draft may have errors. Calls keep running the published version. */
export async function saveDraft(id: string, edit: FlowEdit): Promise<SaveFlowResult> {
  await wait(500);
  const flow = allFlows().find((f) => f.id === id);
  if (!flow) throw new Error("Unknown flow");
  if (taken(edit.name, id)) return { ok: false, reason: "nameTaken" };
  const saved = { ...flow, name: edit.name.trim(), draft: edit.nodes, ...edited() };
  save(saved);
  return { ok: true, flow: saved };
}

/** Makes the draft the next version. New calls use it; calls in progress finish on the old one. */
export async function publishFlow(id: string, edit: FlowEdit): Promise<PublishResult> {
  const refs = refsFor(id, allFlows(), flowRefs);
  if (hasErrors(validateFlow(edit.nodes, { refs, hasNumber: true })))
    return { ok: false, reason: "invalid" };
  const result = await saveDraft(id, edit);
  if (!result.ok) return result;
  const flow: Flow = {
    ...result.flow,
    published: { version: nextVersion(result.flow), nodes: result.flow.draft },
  };
  save(flow);
  return { ok: true, flow };
}
