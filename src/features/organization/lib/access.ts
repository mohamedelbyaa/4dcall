import type { OrgViewer, Person, Role } from "./types";

// Who may do what (docs/08_permissions_matrix.md, "Organization & settings"). The screens use these
// to choose what to show; services/ ask again before every read and write, and the API will too.

export const canManage = (viewer: OrgViewer) => viewer.role === "owner" || viewer.role === "admin";
export const isOwner = (viewer: OrgViewer) => viewer.role === "owner";

/** Users and teams: a Supervisor sees the own team, an Agent nothing. */
export function peopleAccess(viewer: OrgViewer): "manage" | "view" | "none" {
  if (canManage(viewer)) return "manage";
  return viewer.role === "supervisor" ? "view" : "none";
}

export const canSeeTeam = (viewer: OrgViewer, team: string | null) =>
  canManage(viewer) || (viewer.role === "supervisor" && team !== null && team === viewer.team);

/** Nobody assigns Owner: that is a transfer of ownership. */
export const assignableRoles: Role[] = ["admin", "supervisor", "agent"];

/**
 * The Owner can't be edited here, so there is always one. Nobody changes their own role or
 * shuts themselves out.
 */
export const canEditPerson = (viewer: OrgViewer, person: Person) =>
  canManage(viewer) && person.role !== "owner" && person.id !== viewer.id;
