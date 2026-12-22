import type { Ticket, TicketAgent, TicketViewer } from "./types";

// Ticket rows of docs/08_permissions_matrix.md. The API must check them again on every call.

type Owned = Pick<Ticket, "team" | "assigneeId">;

/** See the ticket and add internal notes: Admin all, Supervisor team, Agent own + team. */
export function canView(viewer: TicketViewer, t: Owned): boolean {
  return viewer.role === "admin" || t.team === viewer.team || t.assigneeId === viewer.id;
}

/** Edit, change status, reply, assign, reopen: Admin all, Supervisor team, Agent own. */
export function canEdit(viewer: TicketViewer, t: Owned): boolean {
  if (viewer.role === "admin") return true;
  return viewer.role === "supervisor" ? t.team === viewer.team : t.assigneeId === viewer.id;
}

/** Who this user may give a ticket to: anyone for an Admin, otherwise their own team. */
export function assignable(viewer: TicketViewer, agents: TicketAgent[]): TicketAgent[] {
  return viewer.role === "admin" ? agents : agents.filter((a) => a.team === viewer.team);
}
