import { withSaved } from "@/lib/list";
import {
  account,
  departments,
  peopleAt,
  profile as serverProfile,
  teams as serverTeams,
  viewer as signedIn,
} from "../data/mock-data";
import { assignableRoles, canEditPerson, canManage, isOwner } from "../lib/access";
import { seatsUsed } from "../lib/people";
import { useOrgStore } from "../lib/store";
import type {
  AuditChange,
  AuditEntry,
  AuditValue,
  Department,
  InviteInput,
  InviteResult,
  OrgViewer,
  OrgProfile,
  Person,
  Role,
  SaveTeamResult,
  SettingsSection,
  Team,
  TeamInput,
} from "../lib/types";

// Stand-in for the organization API (writes). Changes stay in this browser session. The real calls
// check the role again, validate, and write the audit log themselves.

const store = useOrgStore;
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const DAY = 86_400_000;
const word = (w: string): AuditValue => ({ word: w });
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

const allPeople = () => withSaved(peopleAt(Date.now()), store.getState().people);
const allTeams = () => withSaved(serverTeams, store.getState().teams);
const allDepartments = () => withSaved(departments, store.getState().departments);
/** The signed-in user, with the role they have now: a transfer of ownership changes it. */
const me = (): OrgViewer => ({
  ...signedIn,
  role: allPeople().find((p) => p.id === signedIn.id)?.role ?? signedIn.role,
});
const profileNow = () => store.getState().profile ?? serverProfile;

function assert(allowed: boolean): asserts allowed {
  if (!allowed) throw new Error("Not allowed");
}

const savePeople = (list: Person[]) =>
  store.setState((s) => ({
    people: { ...s.people, ...Object.fromEntries(list.map((p) => [p.id, p])) },
  }));

function log(
  action: AuditEntry["action"],
  area: AuditEntry["area"],
  target: string,
  rest: Partial<Pick<AuditEntry, "note" | "personId" | "changes">> = {},
) {
  const entry: AuditEntry = {
    id: `au-${crypto.randomUUID()}`,
    at: new Date().toISOString(),
    actor: { name: signedIn.name, role: me().role },
    action,
    area,
    target,
    from: null,
    changes: [],
    ...rest,
  };
  store.setState((s) => ({ audit: [entry, ...s.audit] }));
}

function editable(id: string): Person {
  const person = allPeople().find((p) => p.id === id);
  assert(person !== undefined && canEditPerson(me(), person));
  return person;
}

export async function invitePerson(input: InviteInput): Promise<InviteResult> {
  await wait(500);
  assert(canManage(me()) && assignableRoles.includes(input.role));
  const people = allPeople();
  if (people.some((p) => same(p.email, input.email))) return { ok: false, reason: "emailTaken" };
  if (input.role === "agent" && seatsUsed(people) >= account.seats)
    return { ok: false, reason: "noSeats" };
  const person: Person = {
    id: `user-${crypto.randomUUID()}`,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    role: input.role,
    team: input.team,
    status: "invited",
    statusAt: new Date().toISOString(),
    lastActiveAt: null,
  };
  savePeople([person]);
  log("userInvited", "people", person.name, {
    note: person.team,
    personId: person.id,
    changes: [{ field: "role", from: null, to: word(person.role) }],
  });
  return { ok: true, person };
}

export async function resendInvite(id: string) {
  await wait(500);
  const person = editable(id);
  savePeople([{ ...person, statusAt: new Date().toISOString() }]);
  log("inviteResent", "people", person.name, { personId: id });
}

export async function updatePerson(id: string, patch: { role: Role; team: string | null }) {
  await wait(500);
  const person = editable(id);
  assert(assignableRoles.includes(patch.role));
  const changes: AuditChange[] = [];
  if (patch.role !== person.role)
    changes.push({ field: "role", from: word(person.role), to: word(patch.role) });
  if (patch.team !== person.team)
    changes.push({ field: "team", from: person.team, to: patch.team });
  if (changes.length === 0) return;
  savePeople([{ ...person, ...patch }]);
  const roleChanged = patch.role !== person.role;
  log(roleChanged ? "roleChanged" : "teamChanged", roleChanged ? "roles" : "people", person.name, {
    personId: id,
    changes,
  });
}

/** History stays. Open work goes back to the queues of the team. */
export async function deactivatePerson(id: string) {
  await wait(500);
  const person = editable(id);
  savePeople([{ ...person, status: "deactivated", statusAt: new Date().toISOString() }]);
  log("userDeactivated", "people", person.name, {
    personId: id,
    changes: [{ field: "status", from: word(person.status), to: word("deactivated") }],
  });
}

export async function restorePerson(id: string): Promise<{ ok: boolean }> {
  await wait(500);
  const person = editable(id);
  if (person.role === "agent" && seatsUsed(allPeople()) >= account.seats) return { ok: false };
  // Someone who never signed in goes back to an open invite.
  const status = person.lastActiveAt ? "active" : "invited";
  savePeople([
    { ...person, status, statusAt: status === "invited" ? new Date().toISOString() : null },
  ]);
  log("userRestored", "people", person.name, {
    personId: id,
    changes: [{ field: "status", from: word("deactivated"), to: word(status) }],
  });
  return { ok: true };
}

export async function saveTeam(id: string | null, input: TeamInput): Promise<SaveTeamResult> {
  await wait(500);
  assert(canManage(me()));
  const teams = allTeams();
  if (teams.some((t) => t.id !== id && same(t.name, input.name)))
    return { ok: false, reason: "nameTaken" };
  const old = teams.find((t) => t.id === id);
  const team: Team = { ...input, name: input.name.trim(), id: id ?? `team-${crypto.randomUUID()}` };
  store.setState((s) => ({ teams: { ...s.teams, [team.id]: team } }));
  // People hold the team's name, so they follow a new one.
  if (old && old.name !== team.name)
    savePeople(
      allPeople()
        .filter((p) => p.team === old.name)
        .map((p) => ({ ...p, team: team.name })),
    );
  log(old ? "teamUpdated" : "teamCreated", "people", team.name);
  return { ok: true };
}

/** Renames the departments that changed and adds the new ones. */
export async function saveDepartments(list: Department[]) {
  await wait(500);
  assert(canManage(me()));
  const known = new Map(allDepartments().map((d) => [d.id, d.name]));
  const changed = list.filter((d) => known.get(d.id) !== d.name);
  store.setState((s) => ({
    departments: { ...s.departments, ...Object.fromEntries(changed.map((d) => [d.id, d])) },
  }));
  changed
    .filter((d) => !known.has(d.id))
    .forEach((d) => log("departmentCreated", "people", d.name));
}

export async function saveProfile(next: OrgProfile) {
  await wait(500);
  assert(canManage(me()));
  const old = profileNow();
  store.setState({ profile: next });
  const changes: AuditChange[] = [];
  if (old.supportEmail !== next.supportEmail)
    changes.push({ field: "supportEmail", from: old.supportEmail, to: next.supportEmail });
  if (old.timeZone !== next.timeZone)
    changes.push({ field: "timeZone", from: old.timeZone, to: next.timeZone });
  log("profileUpdated", "settings", next.name, { changes });
}

/** The new owner takes over; the old one stays as an Admin. */
export async function transferOwnership(id: string) {
  await wait(500);
  assert(isOwner(me()));
  const people = allPeople();
  const next = people.find((p) => p.id === id && p.role === "admin" && p.status === "active");
  const owner = people.find((p) => p.role === "owner");
  assert(next !== undefined && owner !== undefined);
  savePeople([
    { ...next, role: "owner" },
    { ...owner, role: "admin" },
  ]);
  log("ownershipTransferred", "roles", next.name, {
    personId: id,
    changes: [{ field: "role", from: word("admin"), to: word("owner") }],
  });
}

/** Nothing is removed for 30 days, and the owner can change their mind until then. */
export async function requestDeletion() {
  await wait(500);
  assert(isOwner(me()));
  store.setState((s) => ({
    account: { ...s.account, deleteOn: new Date(Date.now() + 30 * DAY).toISOString() },
  }));
  log("deletionRequested", "settings", profileNow().name);
}

export async function cancelDeletion() {
  await wait(500);
  assert(isOwner(me()));
  store.setState((s) => ({ account: { ...s.account, deleteOn: null } }));
  log("deletionCancelled", "settings", profileNow().name);
}

/** Monitoring a call and changing an agent's state happen elsewhere, but are logged here. */
export function logLive(
  action: "liveListened" | "liveWhispered" | "liveBarged" | "agentStateChanged",
  person: Pick<Person, "id" | "name">,
  note: string,
) {
  const viewer = me();
  assert(canManage(viewer) || viewer.role === "supervisor");
  log(action, "live", person.name, { note, personId: person.id });
}

/** Settings are saved by their own module, but logged here. */
export function logSettings(section: SettingsSection) {
  const viewer = me();
  assert(canManage(viewer) || viewer.role === "supervisor");
  log(`${section}Settings`, "settings", profileNow().name);
}
