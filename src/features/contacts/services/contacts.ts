import { blocks as serverBlocks, contacts as serverContacts, currentUser } from "../data/mock-data";
import { useContactsStore, withBlockEdits, withEdits } from "../lib/contacts-store";
import { mergeInput, type ReadyRow } from "../lib/import";
import type {
  BlockInput,
  BlockResult,
  ContactInput,
  ContactRecord,
  SaveResult,
} from "../lib/types";

// Stand-in for the contacts API (writes). Changes stay in this browser session. The real calls
// check the permission again, validate the input again, and write the audit log.

const store = useContactsStore;
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const newId = (prefix: string) => `${prefix}-${crypto.randomUUID()}`;
const allContacts = () => withEdits(serverContacts, store.getState());

const save = (records: ContactRecord[]) =>
  store.setState((s) => ({
    saved: { ...s.saved, ...Object.fromEntries(records.map((c) => [c.id, c])) },
  }));

function record(input: ContactInput, old: ContactRecord | null): ContactRecord {
  if (!old) {
    return {
      ...input,
      id: newId("ct"),
      creator: currentUser,
      createdAt: new Date().toISOString(),
      segment: "",
      accounts: {},
      interactions: 0,
    };
  }
  // WhatsApp on the same number moves with it.
  const { whatsapp, ...others } = old.accounts;
  const moved = whatsapp && whatsapp === old.phone ? input.phone : whatsapp;
  return { ...old, ...input, accounts: { ...others, ...(moved && { whatsapp: moved }) } };
}

/** Adds a contact, or edits the one with this id. A phone belongs to one contact only (MOD-02). */
export async function saveContact(id: string | null, input: ContactInput): Promise<SaveResult> {
  await wait(500);
  const all = allContacts();
  const owner = input.phone && all.find((c) => c.phone === input.phone && c.id !== id);
  if (owner) return { ok: false, reason: "phoneTaken", owner };
  const contact = record(input, all.find((c) => c.id === id) ?? null);
  save([contact]);
  return { ok: true, contact };
}

/** The conversations and tickets stay; they show "Deleted contact" (MOD-05). */
export async function deleteContact(id: string) {
  await wait(500);
  store.setState((s) => ({ deleted: [...s.deleted, id] }));
}

export async function blockNumber(input: BlockInput): Promise<BlockResult> {
  await wait(500);
  const { contactId, phone } = input;
  const contact = allContacts().find((c) => c.id === contactId || (phone && c.phone === phone));
  const taken = withBlockEdits(serverBlocks, store.getState()).some(
    (b) =>
      (!b.expiresAt || Date.parse(b.expiresAt) > Date.now()) &&
      ((phone && b.phone === phone) || (contact && b.contactId === contact.id)),
  );
  if (taken) return { ok: false, reason: "alreadyBlocked" };
  const now = Date.now();
  const block = {
    id: newId("bl"),
    contactId: contact?.id ?? null,
    phone,
    reason: input.reason,
    onCall: input.onCall,
    blockedBy: currentUser,
    blockedAt: new Date(now).toISOString(),
    expiresAt: input.days ? new Date(now + input.days * 86_400_000).toISOString() : null,
  };
  store.setState((s) => ({ blocked: [block, ...s.blocked] }));
  return { ok: true, block };
}

export async function unblock(blockId: string) {
  await wait(500);
  store.setState((s) => ({ unblocked: [...s.unblocked, blockId] }));
}

export interface ImportResult {
  created: number;
  updated: number;
  skipped: number;
}

/** Saves the reviewed rows. Every contact it touches gets `tag`, so the import can be found later. */
export async function importContacts(
  rows: ReadyRow[],
  { updateExisting, tag }: { updateExisting: boolean; tag: string },
  onProgress: (done: number) => void,
): Promise<ImportResult> {
  const result: ImportResult = { created: 0, updated: 0, skipped: 0 };
  const records: ContactRecord[] = [];
  const steps = 8;
  const size = Math.max(1, Math.ceil(rows.length / steps));
  for (let start = 0; start < rows.length; start += size) {
    await wait(180);
    for (const { input, existing } of rows.slice(start, start + size)) {
      if (existing && !updateExisting) {
        result.skipped++;
        continue;
      }
      const values = existing ? mergeInput(existing, input) : input;
      records.push(record({ ...values, tags: [...new Set([...values.tags, tag])] }, existing));
      result[existing ? "updated" : "created"]++;
    }
    onProgress(Math.min(rows.length, start + size));
  }
  save(records);
  return result;
}
