import { callFlows, flowRefs, flowsAccess } from "../data/flows";
import { numbers, timeZone } from "../data/numbers";
import type { FlowsData } from "../lib/flows";

// Stand-in for the call-flows API (read). The real call runs on the server, checks the role, and
// returns only the organization's own flows. The editor needs the same data as the list: a flow can
// transfer to any other one, and publishing checks the numbers that run it.

/** Async so the route shows its loading state like it will with real data. */
export async function getFlows(): Promise<FlowsData> {
  if (flowsAccess === "none") return { access: "none" };
  return { access: flowsAccess, flows: callFlows, refs: flowRefs, numbers, timeZone };
}
