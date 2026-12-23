import { phoneMatches } from "@/lib/phone";
import type { Channel } from "@/features/chat-center";
import { handlesOf } from "./contact";
import type { BlockReason, BlockRecord, ContactRecord, Stage } from "./types";

/** null = no filter. These names are the page's URL parameters. */
export interface ContactFilters {
  q: string;
  creator: string | null;
  company: string | null;
  stage: Stage | null;
  channel: Channel | null;
  tag: string | null;
}

export interface BlockFilters {
  q: string;
  reason: BlockReason | null;
  by: string | null;
  channel: Channel | null;
}

function matchesText(c: ContactRecord, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const text = `${c.name} ${c.company} ${c.email}`.toLowerCase();
  return text.includes(q) || (c.phone !== null && phoneMatches(c.phone, q));
}

export function filterContacts(list: ContactRecord[], f: ContactFilters): ContactRecord[] {
  return list.filter(
    (c) =>
      (!f.creator || c.creator === f.creator) &&
      (!f.company || c.company === f.company) &&
      (!f.stage || c.stage === f.stage) &&
      (!f.channel || f.channel in handlesOf(c)) &&
      (!f.tag || c.tags.includes(f.tag)) &&
      matchesText(c, f.q),
  );
}

/** A block with the contact it belongs to, if any. */
export interface BlockRow extends BlockRecord {
  contact: ContactRecord | null;
}

export function blockRows(blocks: BlockRecord[], contacts: ContactRecord[]): BlockRow[] {
  const byId = new Map(contacts.map((c) => [c.id, c]));
  return blocks.map((b) => ({ ...b, contact: (b.contactId && byId.get(b.contactId)) || null }));
}

export function filterBlocks(rows: BlockRow[], f: BlockFilters): BlockRow[] {
  const q = f.q.trim();
  return rows.filter((b) => {
    const handles = b.contact ? handlesOf(b.contact) : { call: b.phone };
    return (
      (!f.reason || b.reason === f.reason) &&
      (!f.by || b.blockedBy === f.by) &&
      (!f.channel || f.channel in handles) &&
      (!q ||
        (b.contact !== null && matchesText(b.contact, q)) ||
        (b.phone !== null && phoneMatches(b.phone, q)))
    );
  });
}
