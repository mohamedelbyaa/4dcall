import { getConversation, type Conversation, type Message } from "@/features/chat-center";
import { access, blocks, contacts, threadOf, timeZone } from "../data/mock-data";
import type { BlockRecord, ContactRecord, ContactsAccess, ContactsData } from "../lib/types";

// Stand-in for the contacts API (reads). The real calls run on the server, filter by the
// organization, and return only contacts this user may see.

const inForce = (b: BlockRecord) => !b.expiresAt || Date.parse(b.expiresAt) > Date.now();

/** Async so the route shows its loading state like it will with real data. */
export async function getContacts(): Promise<ContactsData> {
  return { access, contacts, blocks: blocks.filter(inForce), timeZone };
}

export interface ContactProfileData {
  id: string;
  access: ContactsAccess;
  /** null = no such contact, or not visible to this user. */
  contact: ContactRecord | null;
  blocks: BlockRecord[];
  conversation: Conversation | null;
  /** The thread when there is no Chat center mock conversation. */
  messages: Message[];
  timeZone: string;
}

export async function getContact(id: string): Promise<ContactProfileData> {
  const contact = contacts.find((c) => c.id === id) ?? null;
  return {
    id,
    access,
    contact,
    blocks: blocks.filter((b) => b.contactId === id && inForce(b)),
    conversation: contact?.conversationId ? await getConversation(contact.conversationId) : null,
    messages: contact ? threadOf(contact) : [],
    timeZone,
  };
}
