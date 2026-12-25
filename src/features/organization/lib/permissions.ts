import type { Role } from "./types";

// What each built-in role may do, for the Roles page. Source: docs/08_permissions_matrix.md and the
// Demo file (628:61338, 628:61679). This describes the rules; the server enforces them.

export type Scope = "own" | "team" | "all";
/** yes = allowed, no = not allowed, null = the action doesn't exist there. */
export type Mark = boolean | null;

export interface AreaAccess {
  view: boolean;
  change: boolean;
  remove: boolean;
  scope: Scope | null;
}

export const areaGroups = {
  work: ["conversations", "tickets", "contacts", "calls"],
  monitor: ["live", "agents", "quality", "analytics"],
  admin: ["queues", "tags", "channels", "users", "audit", "billing"],
} as const;
export type AreaGroup = keyof typeof areaGroups;
export type Area = (typeof areaGroups)[AreaGroup][number];

/** "vcd all": view, change, delete, and which records. */
function areaAccess(code: string): AreaAccess {
  const [marks, scope] = code.split(" ");
  return {
    view: marks.includes("v"),
    change: marks.includes("c"),
    remove: marks.includes("d"),
    scope: (scope as Scope | undefined) ?? null,
  };
}

const NONE = "-";
const areas: Record<Area, Record<Role, string>> = {
  conversations: { owner: "vc all", admin: "vc all", supervisor: "vc team", agent: "vc own" },
  tickets: { owner: "vcd all", admin: "vcd all", supervisor: "vc team", agent: "vc own" },
  contacts: { owner: "vcd all", admin: "vcd all", supervisor: "vc all", agent: "vc all" },
  calls: { owner: "v all", admin: "v all", supervisor: "v team", agent: "v own" },
  live: { owner: "vc all", admin: "vc all", supervisor: "vc team", agent: NONE },
  agents: { owner: "vcd all", admin: "vcd all", supervisor: "v team", agent: NONE },
  quality: { owner: "vc all", admin: "vc all", supervisor: "vc team", agent: NONE },
  analytics: { owner: "v all", admin: "v all", supervisor: "v team", agent: NONE },
  queues: { owner: "vcd all", admin: "vcd all", supervisor: "vc team", agent: NONE },
  tags: { owner: "vcd all", admin: "vcd all", supervisor: "vcd all", agent: NONE },
  channels: { owner: "vcd all", admin: "vcd all", supervisor: "v all", agent: NONE },
  users: { owner: "vcd all", admin: "vcd all", supervisor: "v team", agent: NONE },
  audit: { owner: "v all", admin: "v all", supervisor: NONE, agent: NONE },
  billing: { owner: "vc all", admin: NONE, supervisor: NONE, agent: NONE },
};

export const areaAccessOf = (role: Role, area: Area): AreaAccess => areaAccess(areas[area][role]);

export const pageActions = ["see", "create", "change", "delete", "export"] as const;
export type PageAction = (typeof pageActions)[number];

/** Pages of the Work group, as in the sidebar. The Demo file only has this group so far. */
export const workPages = {
  chat: ["conversations", "notes", "ticketFromMessages", "transcripts", "merge", "exportChats"],
  tickets: ["ticketList", "ticketDetail", "newTicket"],
  contacts: ["contactList", "duplicates", "importExport", "block"],
  softphone: ["dial", "callHistory", "callbacks"],
} as const;
export type WorkSection = keyof typeof workPages;
export type WorkPage = (typeof workPages)[WorkSection][number];

export interface PageAccess {
  marks: Record<PageAction, Mark>;
  scope: Scope | null;
}

/** Five marks (see, create, change, delete, export) as y / n / . and the scope. */
const pages: Record<WorkPage, Record<Role, string>> = {
  conversations: {
    owner: "yyy.y all",
    admin: "yyy.y all",
    supervisor: "yyy.n team",
    agent: "yyy.n own",
  },
  notes: { owner: "yy... all", admin: "yy... all", supervisor: "yy... team", agent: "yy... team" },
  ticketFromMessages: { owner: ".y...", admin: ".y...", supervisor: ".y...", agent: ".y..." },
  transcripts: {
    owner: "y...y all",
    admin: "y...y all",
    supervisor: "y...n team",
    agent: "y...n own",
  },
  merge: { owner: "..y.. all", admin: "..y.. all", supervisor: "..y.. team", agent: "..n.." },
  exportChats: { owner: "....y", admin: "....y", supervisor: "....n", agent: "....n" },
  ticketList: {
    owner: "y...y all",
    admin: "y...y all",
    supervisor: "y...y team",
    agent: "y...n team",
  },
  ticketDetail: {
    owner: "yyyy. all",
    admin: "yyyy. all",
    supervisor: "yyyn. team",
    agent: "yyyn. own",
  },
  newTicket: { owner: ".y...", admin: ".y...", supervisor: ".y...", agent: ".y..." },
  contactList: {
    owner: "yyyy. all",
    admin: "yyyy. all",
    supervisor: "yyyn. all",
    agent: "yyyn. all",
  },
  duplicates: { owner: "y.y..", admin: "y.y..", supervisor: "y.y..", agent: "n.n.." },
  importExport: { owner: ".y..y", admin: ".y..y", supervisor: ".n..n", agent: ".n..n" },
  block: { owner: "..y..", admin: "..y..", supervisor: "..y..", agent: "..n.." },
  dial: { owner: ".y...", admin: ".y...", supervisor: ".y...", agent: ".y..." },
  callHistory: {
    owner: "y.y.. all",
    admin: "y.y.. all",
    supervisor: "y.y.. team",
    agent: "y.y.. own",
  },
  callbacks: {
    owner: "yyy.. all",
    admin: "yyy.. all",
    supervisor: "yyy.. team",
    agent: "yyy.. own",
  },
};

const mark = (c: string): Mark => (c === "." ? null : c === "y");

export function pageAccessOf(role: Role, page: WorkPage): PageAccess {
  const [marks, scope] = pages[page][role].split(" ");
  return {
    marks: Object.fromEntries(
      pageActions.map((a, i) => [a, mark(marks[i])]),
    ) as PageAccess["marks"],
    scope: (scope as Scope | undefined) ?? null,
  };
}
