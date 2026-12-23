import { accounts } from "../data/mock-data";
import { sameHandle } from "../lib/handles";
import type { LinkableChannel, LinkResult } from "../lib/types";

// Stand-in for the identity API. The real call checks the permission and writes the audit log (MOD-02 §4.4).

/** Who each account belongs to, for this browser session. */
const owners = new Map(accounts.map((a) => [a.id, a.linkedTo]));

/** Finds the account by its exact handle (never by name, MOD-02 §4.3) and links it if it is free. */
export async function linkAccount(
  channel: LinkableChannel,
  handle: string,
  contactName: string,
): Promise<LinkResult> {
  await new Promise((done) => setTimeout(done, 700));
  const account = accounts.find((a) => a.channel === channel && sameHandle(a.handle, handle));
  if (!account) return { status: "notFound" };
  const owner = owners.get(account.id);
  if (owner) return { status: "taken", account, contactName: owner };
  owners.set(account.id, contactName);
  return { status: "linked", account };
}

/** Undo: the account is free again. */
export function unlinkAccount(accountId: string) {
  owners.set(accountId, null);
}
