import type { Department, Person, PersonStatus, Role, Team, TeamQueue } from "./types";

/** Someone counts as online for this long after their last action. */
const ONLINE_MS = 5 * 60_000;
const DAY = 86_400_000;

export const isOnline = (p: Person, now: number) =>
  p.status === "active" && p.lastActiveAt !== null && now - Date.parse(p.lastActiveAt) < ONLINE_MS;

/** null = no filter. These names are the page's URL parameters. */
export interface PeopleFilters {
  q: string;
  role: Role | null;
  team: string | null;
  status: PersonStatus | null;
}

const order: Record<Role, number> = { owner: 0, admin: 1, supervisor: 2, agent: 3 };

/** The matching people, by role, then by name. */
export function filterPeople(people: Person[], f: PeopleFilters): Person[] {
  const text = f.q.trim().toLowerCase();
  return people
    .filter(
      (p) =>
        (!f.role || p.role === f.role) &&
        (!f.team || p.team === f.team) &&
        (!f.status || p.status === f.status) &&
        `${p.name} ${p.email}`.toLowerCase().includes(text),
    )
    .sort((a, b) => order[a.role] - order[b.role] || a.name.localeCompare(b.name));
}

/** Seats are for agents. An invite holds one; a deactivated agent gives it back. */
export const seatsUsed = (people: Person[]) =>
  people.filter((p) => p.role === "agent" && p.status !== "deactivated").length;

export function peopleStats(people: Person[], now: number) {
  const by = (status: PersonStatus) => people.filter((p) => p.status === status);
  const invited = by("invited");
  const role = (r: Role) => people.filter((p) => p.role === r).length;
  return {
    total: people.length,
    agents: role("agent"),
    supervisors: role("supervisor"),
    admins: role("admin") + role("owner"),
    active: by("active").length,
    thisWeek: by("active").filter(
      (p) => p.lastActiveAt && now - Date.parse(p.lastActiveAt) < 7 * DAY,
    ).length,
    invited: invited.length,
    invitedAgents: invited.filter((p) => p.role === "agent").length,
    /** Days since the oldest open invite. */
    oldestInvite: invited.length
      ? Math.floor((now - Math.min(...invited.map((p) => Date.parse(p.statusAt ?? "")))) / DAY)
      : null,
    deactivated: by("deactivated").length,
  };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const isEmail = (value: string) => EMAIL.test(value.trim());

export interface TeamCard extends Team {
  supervisor: Person | null;
  agents: Person[];
  online: number;
  queues: TeamQueue[];
  channels: string[];
  /** Fewer than half of the team is online. */
  low: boolean;
}

export interface DepartmentGroup {
  department: Department;
  teams: TeamCard[];
  agents: number;
}

/** Teams by department, for the page. A department with no matching team only shows without a search. */
export function groupTeams(
  data: { teams: Team[]; departments: Department[]; people: Person[]; queues: TeamQueue[] },
  now: number,
  filter: { q: string; department: string | null },
): DepartmentGroup[] {
  const text = filter.q.trim().toLowerCase();
  const byId = new Map(data.people.map((p) => [p.id, p]));
  return data.departments
    .filter((d) => !filter.department || d.id === filter.department)
    .map((department) => {
      const teams = data.teams
        .filter((team) => team.departmentId === department.id)
        .map((team): TeamCard => {
          const agents = data.people.filter(
            (p) => p.team === team.name && p.role === "agent" && p.status !== "deactivated",
          );
          const online = agents.filter((p) => isOnline(p, now)).length;
          const queues = data.queues.filter((q) => q.team === team.name);
          return {
            ...team,
            supervisor: byId.get(team.supervisorId) ?? null,
            agents,
            online,
            queues,
            channels: [...new Set(queues.flatMap((q) => q.channels))],
            low: agents.length > 0 && online * 2 < agents.length,
          };
        })
        .filter((team) =>
          `${team.name} ${team.supervisor?.name ?? ""}`.toLowerCase().includes(text),
        );
      return { department, teams, agents: teams.reduce((n, team) => n + team.agents.length, 0) };
    })
    .filter((group) => group.teams.length > 0 || !text);
}
