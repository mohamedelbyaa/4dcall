import { getConversation, getTeammates, type Message } from "@/features/chat-center";
import { getContact, getContacts } from "@/features/contacts";
import { categories, ticketsAt, timeZone, viewer as signedIn } from "../data/mock-data";
import { canView } from "../lib/access";
import type {
  Requester,
  TicketAgent,
  TicketDetailData,
  TicketsData,
  TicketViewer,
} from "../lib/types";

// Stand-in for the tickets API (reads). The real calls run on the server, check the role, and
// return only the tickets this user may see.

export async function getAgents(): Promise<TicketAgent[]> {
  const team = (await getTeammates()).map(({ id, name, team }) => ({ id, name, team }));
  const { id, name, team: own } = signedIn;
  return [{ id, name, team: own }, ...team];
}

/** The contacts a ticket can be opened for. */
export async function getRequesters(): Promise<Requester[]> {
  const { access, contacts } = await getContacts();
  if (!access.view) return [];
  return contacts.map((c) => ({
    conversationId: c.conversationId ?? c.id,
    contactId: c.id,
    name: c.name,
    company: c.company,
    role: c.role,
    phone: c.phone,
    email: c.email,
    channels: [
      ...(c.phone ? (["call"] as const) : []),
      ...(["whatsapp", "instagram", "messenger"] as const).filter((ch) => c.accounts[ch]),
    ],
  }));
}

/** `viewer` null = a role that can't open tickets. */
export async function getTickets(viewer: TicketViewer | null = signedIn): Promise<TicketsData> {
  if (!viewer) return { access: "none" };
  const [agents, requesters] = await Promise.all([getAgents(), getRequesters()]);
  const now = Date.now();
  return {
    access: "view",
    viewer,
    agents,
    categories,
    timeZone,
    now,
    tickets: ticketsAt(now, requesters, agents).filter((t) => canView(viewer, t)),
  };
}

export async function getTicket(
  id: string,
  viewer: TicketViewer | null = signedIn,
): Promise<TicketDetailData> {
  const data = await getTickets(viewer);
  if (data.access === "none") return { access: "none", id };
  const { tickets, ...context } = data;
  const ticket = tickets.find((t) => t.id === id) ?? null;
  return { ...context, id, ticket, messages: ticket ? await threadOf(ticket.requester) : [] };
}

async function threadOf({ conversationId, contactId }: Requester): Promise<Message[]> {
  if (!contactId) return (await getConversation(conversationId))?.messages ?? [];
  const { conversation, messages } = await getContact(contactId);
  return conversation?.messages ?? messages;
}
