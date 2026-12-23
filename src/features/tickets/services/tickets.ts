import { canEdit, canView } from "../lib/access";
import { changeTicket, newTicket, nextStatuses, replied, withNote } from "../lib/tickets";
import { useTicketsStore } from "../lib/tickets-store";
import type { Ticket, TicketChange, TicketInput, TicketsContext } from "../lib/types";

// Stand-in for the tickets API (writes). Changes stay in this browser session. The real calls get
// the user from the session, check the role again, validate, and write the history.

type Session = Pick<TicketsContext, "viewer" | "agents" | "categories">;

const store = useTicketsStore;
const wait = () => new Promise((done) => setTimeout(done, 400));
const actor = ({ viewer }: Session) => ({ by: viewer.name, now: Date.now() });

function save(ticket: Ticket): Ticket {
  store.setState((s) => ({ tickets: { ...s.tickets, [ticket.id]: ticket } }));
  return ticket;
}

function allow(ok: boolean) {
  if (!ok) throw new Error("forbidden");
}

/** Above the mock tickets' numbers. The API hands out the real ones. */
let lastNumber = 1060;

export async function createTicket(input: TicketInput, session: Session): Promise<Ticket> {
  await wait();
  return save(newTicket(`INC-${++lastNumber}`, input, session, actor(session)));
}

export async function updateTicket(ticket: Ticket, change: TicketChange, session: Session) {
  allow(canEdit(session.viewer, ticket));
  if ("status" in change) allow(nextStatuses(ticket.status).includes(change.status));
  await wait();
  return save(changeTicket(ticket, change, session.agents, actor(session)));
}

export async function addTicketNote(ticket: Ticket, text: string, session: Session) {
  allow(canView(session.viewer, ticket));
  await wait();
  return save(withNote(ticket, text, actor(session)));
}

/** The thread sends the message itself; this keeps the ticket's clock and history in step. */
export function recordReply(ticket: Ticket, session: Session) {
  allow(canEdit(session.viewer, ticket));
  return save(replied(ticket, actor(session)));
}
