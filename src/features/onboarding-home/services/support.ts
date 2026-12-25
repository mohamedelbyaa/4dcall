import type { SupportRequest } from "../lib/help";
import { useSupportStore as store } from "../lib/support-store";

// Stand-in for the support API (writes). Nothing leaves this browser yet; the real call takes the
// sender from the session, checks the files again, and sends the request to the 4DCall team.

export type RequestInput = Pick<
  SupportRequest,
  "subject" | "category" | "priority" | "affected"
> & { text: string; files: string[] };

const wait = () => new Promise((done) => setTimeout(done, 400));

function save(request: SupportRequest): SupportRequest {
  store.setState((s) => ({ requests: { ...s.requests, [request.id]: request } }));
  return request;
}

/** Above the mock requests' numbers. The API hands out the real ones. */
let lastNumber = 1048;

export async function createRequest(input: RequestInput, by: string): Promise<SupportRequest> {
  await wait();
  const { text, files, ...rest } = input;
  const at = new Date().toISOString();
  return save({
    ...rest,
    id: `SR-${++lastNumber}`,
    status: "open",
    openedAt: at,
    updatedAt: at,
    assignee: null,
    messages: [{ id: "m1", by, support: false, at, text, files }],
  });
}

/** An answer puts the request back with the 4DCall team. */
export async function replyToRequest(
  request: SupportRequest,
  text: string,
  files: string[],
  by: string,
): Promise<void> {
  await wait();
  const at = new Date().toISOString();
  save({
    ...request,
    status: "open",
    updatedAt: at,
    messages: [
      ...request.messages,
      { id: `m${request.messages.length + 1}`, by, support: false, at, text, files },
    ],
  });
}

export async function resolveRequest(request: SupportRequest): Promise<void> {
  await wait();
  save({ ...request, status: "resolved", updatedAt: new Date().toISOString() });
}
