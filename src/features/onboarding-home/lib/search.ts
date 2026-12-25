import type { ContactRecord } from "@/features/contacts";
import type { Channel, Conversation } from "@/features/chat-center";
import type { Ticket } from "@/features/tickets";
import { parsePhone, phoneMatches } from "@/lib/phone";

export interface SearchData {
  contacts: ContactRecord[];
  conversations: Conversation[];
  tickets: Ticket[];
  isDone: (ticket: Ticket) => boolean;
}

export interface ContactHit {
  id: string;
  name: string;
  company: string;
  phone: string | null;
  /** Written channels this contact already has. */
  channels: Exclude<Channel, "call">[];
  conversationId?: string;
}
export type ConversationHit = Pick<
  Conversation,
  "id" | "name" | "preview" | "time" | "channels" | "status"
>;
export interface TicketHit {
  ticket: Ticket;
  assignee: string | null;
}

export interface SearchResults {
  contacts: ContactHit[];
  conversations: ConversationHit[];
  tickets: TicketHit[];
  /** Searching a ticket's number also gives the conversation it came from. */
  linked: ConversationHit | null;
}

/** Rows per group; the pages have their own full search. */
const LIMIT = 5;

/** Someone is typing a number to call, not a word: "055 987", "+9665…". */
export function isPhoneQuery(query: string): boolean {
  return /^[+0٠][\d٠-٩\s()-]*$/.test(query.trim()) && query.replace(/[^\d٠-٩]/g, "").length >= 2;
}

/** The number once it is complete, in E.164. */
export function completePhone(query: string): string | null {
  if (!isPhoneQuery(query)) return null;
  const phone = parsePhone(query);
  return "e164" in phone ? phone.e164 : null;
}

/** "INC-1042", "inc 1042" or just "1042". */
export function ticketNumber(query: string): string | null {
  return /^(?:inc[-\s]?)?(\d{3,})$/i.exec(query.trim())?.[1] ?? null;
}

const has = (text: string, q: string) => text.toLowerCase().includes(q);

export function search(
  { contacts, conversations, tickets, isDone }: SearchData,
  query: string,
  includeClosed: boolean,
  nameOf: (id: string) => string | null,
): SearchResults {
  const q = query.trim().toLowerCase();
  const number = ticketNumber(q);
  const byPhone = (phone: string | null) => phone !== null && !number && phoneMatches(phone, q);
  const hit = (c: Conversation): ConversationHit => ({
    id: c.id,
    name: c.name,
    preview: c.preview,
    time: c.time,
    channels: c.channels,
    status: c.status,
  });

  const exact = number ? tickets.find((t) => t.id.endsWith(`-${number}`)) : undefined;
  const linked = exact && conversations.find((c) => c.id === exact.requester.conversationId);

  return {
    contacts: contacts
      .filter((c) => has(c.name, q) || has(c.company, q) || has(c.email, q) || byPhone(c.phone))
      .slice(0, LIMIT)
      .map((c) => ({
        id: c.id,
        name: c.name,
        company: c.company,
        phone: c.phone,
        channels: Object.keys(c.accounts) as ContactHit["channels"],
        conversationId: c.conversationId,
      })),
    conversations: conversations
      .filter((c) => c !== linked && (has(c.name, q) || has(c.preview, q) || byPhone(c.phone)))
      .slice(0, LIMIT)
      .map(hit),
    tickets: tickets
      .filter(
        (t) =>
          t === exact ||
          ((includeClosed || !isDone(t)) &&
            (has(t.subject, q) || has(t.id, q) || has(t.requester.name, q))),
      )
      .slice(0, LIMIT)
      .map((ticket) => ({
        ticket,
        assignee: ticket.assigneeId ? nameOf(ticket.assigneeId) : null,
      })),
    linked: linked ? hit(linked) : null,
  };
}

export const isEmpty = (r: SearchResults) =>
  r.contacts.length + r.conversations.length + r.tickets.length === 0 && !r.linked;

/** Splits a text around what was typed, to highlight it. */
export function splitMatch(text: string, query: string): [string, string, string] {
  const q = query.trim().toLowerCase();
  const at = q ? text.toLowerCase().indexOf(q) : -1;
  if (at < 0) return [text, "", ""];
  return [text.slice(0, at), text.slice(at, at + q.length), text.slice(at + q.length)];
}

/** Keys that run a command from anywhere. Physical keys, so they work with an Arabic keyboard. */
export const shortcuts = {
  newTicket: ["KeyN", "KeyT"],
  call: ["KeyC"],
  available: ["KeyS", "KeyA"],
  break: ["KeyS", "KeyB"],
  stats: ["KeyG", "KeyS"],
  language: ["KeyL"],
} as const;
export type Shortcut = keyof typeof shortcuts;

/** What the keys pressed so far mean: a command, the start of one, or nothing. */
export function readKeys(pressed: string[], enabled: Shortcut[]): Shortcut | "partial" | null {
  const matches = enabled.filter((id) => pressed.every((key, i) => shortcuts[id][i] === key));
  const done = matches.find((id) => shortcuts[id].length === pressed.length);
  return done ?? (matches.length > 0 ? "partial" : null);
}
