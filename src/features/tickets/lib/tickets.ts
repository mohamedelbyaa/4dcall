import { dueTimes, isDone, slaOf, withPriority, withStatus } from "./sla";
import {
  ticketStatuses,
  type Priority,
  type Ticket,
  type TicketAgent,
  type TicketCategory,
  type TicketChange,
  type TicketEvent,
  type TicketInput,
  type TicketStatus,
} from "./types";

/** Stands for "unassigned" in filters and selects, which can't hold an empty value. */
export const NOBODY = "nobody";

/** An assignee filter for everyone in a team. */
export const teamKey = (team: string) => `team:${team}`;

/** The SLA states worth filtering on. */
export const lateStates = ["overdue", "atRisk"] as const;

/** null = no filter. These names are the page's URL parameters. */
export interface TicketFilters {
  q: string;
  status: TicketStatus | null;
  priority: Priority | null;
  category: string | null;
  /** A person's id, NOBODY, or a teamKey. */
  assignee: string | null;
  sla: (typeof lateStates)[number] | null;
}

/** Latest change first. */
const byActivity = (a: Ticket, b: Ticket) => b.updatedAt.localeCompare(a.updatedAt);

/** Running clocks first by due time, then paused, then finished tickets, newest first. */
function bySla(now: number) {
  const group = (t: Ticket) => (isDone(t.status) ? 2 : t.status === "waiting" ? 1 : 0);
  return (a: Ticket, b: Ticket) =>
    group(a) - group(b) ||
    (isDone(a.status)
      ? b.updatedAt.localeCompare(a.updatedAt)
      : slaOf(a, now).due.localeCompare(slaOf(b, now).due));
}

export type TicketSort = "activity" | "sla";

export function filterTickets(
  tickets: Ticket[],
  f: TicketFilters,
  now: number,
  sort: TicketSort = "sla",
): Ticket[] {
  const text = f.q.trim().toLowerCase();
  return tickets
    .filter(
      (t) =>
        (!f.status || t.status === f.status) &&
        (!f.priority || t.priority === f.priority) &&
        (!f.category || t.categoryId === f.category) &&
        (!f.assignee || [t.assigneeId ?? NOBODY, teamKey(t.team)].includes(f.assignee)) &&
        (!f.sla || slaOf(t, now).state === f.sla) &&
        `${t.id} ${t.subject} ${t.requester.name} ${t.requester.company}`
          .toLowerCase()
          .includes(text),
    )
    .sort(sort === "sla" ? bySla(now) : byActivity);
}

/** Where a ticket can go next. "New" is only for a ticket nobody opened; a closed one can only reopen. */
export function nextStatuses(status: TicketStatus): TicketStatus[] {
  if (status === "closed") return ["closed", "open"];
  return ticketStatuses.filter((s) => s !== "new" || status === "new");
}

/** Resolved and closed tickets share the board's last column. */
export const boardColumns = ["new", "open", "inProgress", "waiting", "done"] as const;
export type BoardColumn = (typeof boardColumns)[number];

export const columnOf = (status: TicketStatus): BoardColumn =>
  status === "resolved" || status === "closed" ? "done" : status;

/** The status a ticket gets in a column. */
export const statusOf = (column: BoardColumn): TicketStatus =>
  column === "done" ? "resolved" : column;

/** The other columns a ticket with this status can move to. */
export function moveTargets(status: TicketStatus): BoardColumn[] {
  const next = nextStatuses(status);
  return boardColumns.filter((c) => c !== columnOf(status) && next.includes(statusOf(c)));
}

interface Actor {
  by: string;
  now: number;
}

const stamp = ({ by, now }: Actor) => ({
  id: crypto.randomUUID(),
  at: new Date(now).toISOString(),
  by,
});

const logged = (t: Ticket, actor: Actor, event: TicketEvent): Ticket => ({
  ...t,
  updatedAt: new Date(actor.now).toISOString(),
  events: [event, ...t.events],
});

export function newTicket(
  id: string,
  input: TicketInput,
  { agents, categories }: { agents: TicketAgent[]; categories: TicketCategory[] },
  actor: Actor,
): Ticket {
  const createdAt = new Date(actor.now).toISOString();
  const assignee = agents.find((a) => a.id === input.assigneeId);
  const team = assignee?.team ?? categories.find((c) => c.id === input.categoryId)?.team ?? "";
  return {
    ...input,
    id,
    team,
    createdAt,
    updatedAt: createdAt,
    ...dueTimes(actor.now, input.priority),
    firstRespondedAt: null,
    waitingSince: input.status === "waiting" ? createdAt : null,
    resolvedAt: null,
    notes: [],
    events: [{ ...stamp(actor), kind: "created" }],
  };
}

export function changeTicket(
  t: Ticket,
  change: TicketChange,
  agents: TicketAgent[],
  actor: Actor,
): Ticket {
  const line = stamp(actor);
  if ("status" in change)
    return logged(withStatus(t, change.status, actor.now), actor, {
      ...line,
      kind: "status",
      to: change.status,
    });
  if ("priority" in change)
    return logged(withPriority(t, change.priority), actor, {
      ...line,
      kind: "priority",
      to: change.priority,
    });
  if ("categoryId" in change)
    return logged({ ...t, categoryId: change.categoryId }, actor, {
      ...line,
      kind: "category",
      to: change.categoryId,
    });
  // Without an assignee the ticket stays in its team's queue.
  const team = agents.find((a) => a.id === change.assigneeId)?.team ?? t.team;
  return logged({ ...t, assigneeId: change.assigneeId, team }, actor, {
    ...line,
    kind: "assigned",
    to: change.assigneeId,
  });
}

/** An answer to the customer stops the first-response clock and starts the work on a new ticket. */
export function replied(t: Ticket, actor: Actor): Ticket {
  const status = t.status === "new" ? "open" : t.status;
  const at = new Date(actor.now).toISOString();
  return logged({ ...t, status, firstRespondedAt: t.firstRespondedAt ?? at }, actor, {
    ...stamp(actor),
    kind: "replied",
  });
}

export function withNote(t: Ticket, text: string, actor: Actor): Ticket {
  const note = { ...stamp(actor), text };
  return { ...t, updatedAt: note.at, notes: [note, ...t.notes] };
}
