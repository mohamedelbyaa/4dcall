import { getChannelHub } from "@/features/channels-identity";
import { getQueues } from "@/features/voice-telephony";
import {
  account,
  auditAt,
  demoViewers,
  departments,
  peopleAt,
  profile,
  teams,
  timeZone,
  viewer as signedIn,
} from "../data/mock-data";
import { canManage, canSeeTeam, peopleAccess } from "../lib/access";
import type {
  AuditData,
  OrgViewer,
  PeopleData,
  ProfileData,
  RolesData,
  TeamQueue,
  TeamsData,
} from "../lib/types";

// Stand-in for the organization API (reads). The real calls run on the server, check the role, and
// return only what this user may see.

async function queuesOfOrg(): Promise<{ queues: TeamQueue[]; short: number }> {
  const data = await getQueues();
  if (data.access === "none") return { queues: [], short: 0 };
  return {
    queues: data.queues.map(({ id, name, team, channels }) => ({ id, name, team, channels })),
    short: data.queues.filter((q) => !q.paused && q.live.health !== "healthy").length,
  };
}

/**
 * Who is signed in. Home shows each role its own page; until there is a real sign-in,
 * a development build can ask to see it as another role.
 */
export async function getViewer(as?: unknown): Promise<OrgViewer> {
  const other = process.env.NODE_ENV === "production" ? undefined : demoViewers[String(as)];
  return other ?? signedIn;
}

const context = (viewer: OrgViewer) => ({ viewer, timeZone, now: Date.now() });

export async function getOrgProfile(viewer: OrgViewer = signedIn): Promise<ProfileData> {
  if (!canManage(viewer)) return { access: "none" };
  const [{ queues, short }, hub] = await Promise.all([queuesOfOrg(), getChannelHub()]);
  const base = context(viewer);
  return {
    ...base,
    access: "manage",
    profile,
    account,
    people: peopleAt(base.now),
    teams,
    queues: { total: queues.length, short },
    channels: {
      connected:
        hub.access === "none" ? [] : hub.channels.filter((c) => c.detail).map((c) => c.kind),
    },
    audit: auditAt(base.now),
  };
}

export async function getPeople(viewer: OrgViewer = signedIn): Promise<PeopleData> {
  const access = peopleAccess(viewer);
  if (access === "none") return { access };
  const base = context(viewer);
  return {
    ...base,
    access,
    orgName: profile.name,
    people: peopleAt(base.now).filter((p) => canSeeTeam(viewer, p.team)),
    teams: teams.map((t) => t.name).filter((name) => canSeeTeam(viewer, name)),
    seats: account.seats,
  };
}

export async function getTeams(viewer: OrgViewer = signedIn): Promise<TeamsData> {
  const access = peopleAccess(viewer);
  if (access === "none") return { access };
  const base = context(viewer);
  const { queues } = await queuesOfOrg();
  const visible = teams.filter((t) => canSeeTeam(viewer, t.name));
  const inUse = new Set(visible.map((t) => t.departmentId));
  return {
    ...base,
    access,
    teams: visible,
    departments: access === "manage" ? departments : departments.filter((d) => inUse.has(d.id)),
    people: peopleAt(base.now).filter((p) => canSeeTeam(viewer, p.team)),
    queues: queues.filter((q) => canSeeTeam(viewer, q.team)),
  };
}

export async function getRoles(viewer: OrgViewer = signedIn): Promise<RolesData> {
  if (!canManage(viewer)) return { access: "none" };
  const base = context(viewer);
  return { ...base, access: "manage", people: peopleAt(base.now) };
}

export async function getAuditLog(viewer: OrgViewer = signedIn): Promise<AuditData> {
  if (!canManage(viewer)) return { access: "none" };
  const base = context(viewer);
  return { ...base, access: "manage", entries: auditAt(base.now) };
}
