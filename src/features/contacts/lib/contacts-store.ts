"use client";

import { create } from "zustand";
import type { BlockRecord, ContactRecord } from "./types";

interface ContactsState {
  /** Contacts added, edited or imported in this browser session, by id. */
  saved: Record<string, ContactRecord>;
  deleted: string[];
  blocked: BlockRecord[];
  /** Block ids. */
  unblocked: string[];
}

export const noEdits: ContactsState = { saved: {}, deleted: [], blocked: [], unblocked: [] };

/** Mock only: the session's changes, lost on refresh. The API's own lists replace it. */
export const useContactsStore = create<ContactsState>(() => noEdits);

/** The server's contacts with this session's changes: new ones first, edited ones in place. */
export function withEdits(
  contacts: ContactRecord[],
  { saved, deleted }: Pick<ContactsState, "saved" | "deleted">,
): ContactRecord[] {
  const known = new Set(contacts.map((c) => c.id));
  const added = Object.values(saved).filter((c) => !known.has(c.id));
  return [...added.reverse(), ...contacts.map((c) => saved[c.id] ?? c)].filter(
    (c) => !deleted.includes(c.id),
  );
}

/** Blocks still in force. The number stays blocked when its contact is deleted. */
export function withBlockEdits(
  blocks: BlockRecord[],
  { blocked, unblocked }: Pick<ContactsState, "blocked" | "unblocked">,
): BlockRecord[] {
  return [...blocked, ...blocks].filter((b) => !unblocked.includes(b.id));
}
