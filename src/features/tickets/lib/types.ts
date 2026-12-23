import type { Channel, Message } from "@/features/chat-center";

/** Fixed set: the SLA clock reads these (Settings · Ticket settings, Figma 628:65263). */
export const ticketStatuses = [
  "new",
  "open",
  "inProgress",
  "waiting",
  "resolved",
  "closed",
] as const;
export type TicketStatus = (typeof ticketStatuses)[number];

/** Most urgent first. */
export const priorities = ["urgent", "high", "normal", "low"] as const;
export type Priority = (typeof priorities)[number];

/** The customer, as the ticket shows them. */
export interface Requester {
  /** The customer's thread in the Chat center (one contact = one conversation). */
  conversationId: string;
  /** Missing = not saved as a contact. */
  contactId?: string;
  name: string;
  company: string;
  role: string;
  /** E.164 */
  phone: string | null;
  email: string;
  /** Channels the customer can be reached on. */
  channels: Channel[];
}

export interface TicketNote {
  id: string;
  text: string;
  by: string;
  at: string;
}

/** One line of the history. `by` missing = the customer or the system. */
export type TicketEvent = { id: string; at: string; by?: string } & (
  | { kind: "created" }
  | { kind: "replied" }
  | { kind: "status"; to: TicketStatus }
  | { kind: "priority"; to: Priority }
  | { kind: "category"; to: string }
  | { kind: "assigned"; to: string | null }
);

export interface Ticket {
  /** Number with the organization's prefix, e.g. INC-1042. */
  id: string;
  subject: string;
  description: string;
  requester: Requester;
  /** Started from the customer's conversation, or created on its own (D-027). */
  source: "conversation" | "standalone";
  channel: Channel;
  status: TicketStatus;
  priority: Priority;
  categoryId: string;
  /** Owns the ticket, also while nobody is assigned. */
  team: string;
  assigneeId: string | null;
  createdAt: string;
  updatedAt: string;
  /** SLA clock. The due times already include the time the ticket was paused. */
  firstResponseDue: string;
  resolutionDue: string;
  firstRespondedAt: string | null;
  waitingSince: string | null;
  resolvedAt: string | null;
  notes: TicketNote[];
  events: TicketEvent[];
}

export interface TicketAgent {
  id: string;
  name: string;
  team: string;
}

/** Kept by an admin in Settings. A new ticket goes to the category's team. */
export interface TicketCategory {
  id: string;
  name: string;
  team: string;
}

/** The signed-in user. An Owner counts as an admin here. */
export interface TicketViewer extends TicketAgent {
  role: "admin" | "supervisor" | "agent";
}

/** What every ticket screen needs, limited to what this user may see. */
export interface TicketsContext {
  access: "view";
  viewer: TicketViewer;
  agents: TicketAgent[];
  categories: TicketCategory[];
  timeZone: string;
  /** Server time, so the first render counts the same time left. */
  now: number;
}

export type TicketsData = { access: "none" } | (TicketsContext & { tickets: Ticket[] });

export type TicketDetailData =
  | { access: "none"; id: string }
  | (TicketsContext & {
      id: string;
      /** null = no such ticket, or not visible to this user. */
      ticket: Ticket | null;
      /** The customer's conversation. */
      messages: Message[];
    });

export interface TicketInput {
  subject: string;
  description: string;
  requester: Requester;
  source: Ticket["source"];
  channel: Channel;
  status: TicketStatus;
  priority: Priority;
  categoryId: string;
  assigneeId: string | null;
}

/** One thing changed on a ticket. */
export type TicketChange =
  | { status: TicketStatus }
  | { priority: Priority }
  | { categoryId: string }
  | { assigneeId: string | null };
