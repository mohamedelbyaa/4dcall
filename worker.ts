// Cloudflare entry point: the demo password gate, then the OpenNext app.
// https://opennext.js.org/cloudflare/howtos/custom-worker
import { checkDemoGate, withNoindex, type DemoGateEnv } from "./src/lib/demo-gate";
// The file exists only after a build, so "@ts-expect-error" would fail once it does.
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore `.open-next/worker.js` is generated at build time
import app from "./.open-next/worker.js";

const worker = {
  async fetch(request: Request, env: DemoGateEnv, ctx: unknown) {
    const refused = await checkDemoGate(request, env);
    return withNoindex(refused ?? (await app.fetch(request, env, ctx)));
  },
};

export default worker;
