import type {
  AuditAction,
  AuditArea,
  AuditChange,
  AuditEntry,
  AuditValue,
  Department,
  OrgAccount,
  OrgProfile,
  OrgViewer,
  Person,
  PersonStatus,
  Role,
  Team,
} from "../lib/types";

// Mock data in the shape of the Demo file (628:60326 – 628:62127). Read only by services/. The
// agents are the ones of the queues (voice-telephony), so every page counts the same people.

export const timeZone = "Asia/Riyadh";
const HOUR = 3_600_000;
const ago = (now: number, hours: number) => new Date(now - hours * HOUR).toISOString();

/** The signed-in user of the shell's avatar (LA). Change the role to see what the others see. */
export const viewer: OrgViewer = {
  id: "layla",
  name: "Layla Alharbi",
  role: "owner",
  team: null,
};

/** To look at the other roles' home pages. */
export const demoViewers: Partial<Record<string, OrgViewer>> = {
  supervisor: { id: "omar-q", name: "Omar Alqahtani", role: "supervisor", team: "Care" },
  agent: { id: "ag-sara", name: "Sara Alotaibi", role: "agent", team: "Care" },
};

export const profile: OrgProfile = {
  name: "Northstar Services",
  publicName: "Northstar",
  description: "",
  industry: "retail",
  size: "51-200",
  website: "northstar.sa",
  supportEmail: "care@northstar.sa",
  country: "sa",
  timeZone: "Asia/Riyadh",
  workWeek: "sunThu",
  currency: "SAR",
  language: "ar",
  dateFormat: "dmy",
};

export const account: OrgAccount = {
  id: "ns-4821",
  address: "northstar.4dcall.sa",
  plan: "Growth",
  seats: 50,
  createdAt: "2026-03-12T09:00:00+03:00",
  createdBy: "Layla Alharbi",
  deleteOn: null,
};

export const departments: Department[] = [
  { id: "service", name: "Customer service" },
  { id: "finance", name: "Finance" },
  { id: "revenue", name: "Revenue" },
];

export const teams: Team[] = [
  { id: "care", name: "Care", departmentId: "service", supervisorId: "omar-q" },
  { id: "tech", name: "Tech support", departmentId: "service", supervisorId: "turki-s" },
  { id: "billing", name: "Billing", departmentId: "finance", supervisorId: "huda-s" },
  { id: "sales", name: "Sales", departmentId: "revenue", supervisorId: "yousef-h" },
  { id: "key", name: "Key accounts", departmentId: "revenue", supervisorId: "abeer-g" },
];

type Seed = [
  id: string,
  name: string,
  role: Role,
  team: string | null,
  /** Hours since the last action. Null = never signed in. */
  lastActive: number | null,
  status?: PersonStatus,
  /** Hours since the invite or the deactivation. */
  statusAgo?: number,
];

const seeds: Seed[] = [
  ["layla", "Layla Alharbi", "owner", null, 0],
  ["faisal-d", "Faisal Al-Dosari", "admin", null, 2],
  ["omar-q", "Omar Alqahtani", "supervisor", "Care", 0],
  ["turki-s", "Turki Alsubaie", "supervisor", "Tech support", 0],
  ["huda-s", "Huda Alshammari", "supervisor", "Billing", 0.2],
  ["yousef-h", "Yousef Alharthi", "supervisor", "Sales", 0],
  ["abeer-g", "Abeer Alghamdi", "supervisor", "Key accounts", 1],
  ["ag-nora", "Nora Alshehri", "agent", "Care", 0],
  ["ag-ahmed", "Ahmed Alharbi", "agent", "Care", 0.03],
  ["ag-reem", "Reem Alqahtani", "agent", "Care", 0.02],
  ["ag-sara", "Sara Alotaibi", "agent", "Care", 0],
  ["ag-lina", "Lina Alzahrani", "agent", "Care", 0.04],
  ["ag-fahad", "Fahad Alshammari", "agent", "Care", 26],
  ["ag-maha", "Maha Alanazi", "agent", "Care", 72],
  ["ag-yousef", "Yousef Alsubaie", "agent", "Tech support", 0],
  ["ag-dana", "Dana Alrashid", "agent", "Tech support", 20],
  ["ag-bader", "Bader Alenezi", "agent", "Tech support", 0.01],
  ["ag-ghada", "Ghada Almalki", "agent", "Tech support", 0],
  ["ag-salma", "Salma Alharthi", "agent", "Billing", 0],
  ["ag-nasser", "Nasser Alqarni", "agent", "Billing", 30],
  ["ag-huda", "Huda Aldosari", "agent", "Billing", 0],
  ["ag-majed", "Majed Alomari", "agent", "Sales", 0],
  ["ag-abeer", "Abeer Alshahrani", "agent", "Sales", 0.02],
  ["ag-turki", "Turki Aljohani", "agent", "Sales", 0.06],
  ["ag-omar", "Omar Alghamdi", "agent", "Sales", 0],
  ["ag-khalid", "Khalid Almutairi", "agent", "Key accounts", 0],
  ["ag-latifa", "Latifa Alhamad", "agent", "Key accounts", 28],
  ["ag-hessa", "Hessa Alsaleh", "agent", "Key accounts", 22],
  ["ag-faisal", "Faisal Alotaibi", "agent", "Billing", 24],
  ["ag-jana", "Jana Alshehri", "agent", "Sales", 70],
  ["ag-lama", "Lama Al-Rashid", "agent", "Care", null, "invited", 5],
  ["ag-rakan", "Rakan Almutlaq", "agent", "Tech support", null, "invited", 50],
  ["ag-majed-a", "Majed Alanazi", "agent", "Billing", 600, "deactivated", 560],
];

const emailOf = (name: string) =>
  `${name.toLowerCase().replaceAll("-", "").replaceAll(" ", ".")}@northstar.sa`;

export const peopleAt = (now: number): Person[] =>
  seeds.map(([id, name, role, team, lastActive, status = "active", statusAgo]) => ({
    id,
    name,
    email: emailOf(name),
    role,
    team,
    status,
    statusAt: statusAgo === undefined ? null : ago(now, statusAgo),
    lastActiveAt: lastActive === null ? null : ago(now, lastActive),
  }));

const word = (w: string): AuditValue => ({ word: w });
const change = (field: AuditChange["field"], from: AuditValue, to: AuditValue): AuditChange => ({
  field,
  from,
  to,
});

const layla: AuditEntry["actor"] = { name: "Layla Alharbi", role: "owner" };
const faisal: AuditEntry["actor"] = { name: "Faisal Al-Dosari", role: "admin" };
const omar: AuditEntry["actor"] = { name: "Omar Alqahtani", role: "supervisor" };

type AuditSeed = [
  hoursAgo: number,
  actor: AuditEntry["actor"],
  action: AuditAction,
  area: AuditArea,
  target: string,
  rest?: Partial<Pick<AuditEntry, "note" | "personId" | "changes">>,
];

const audit: AuditSeed[] = [
  [
    5,
    layla,
    "userInvited",
    "people",
    "Lama Al-Rashid",
    { note: "Care", personId: "ag-lama", changes: [change("role", null, word("agent"))] },
  ],
  [
    6,
    omar,
    "liveListened",
    "live",
    "Nora Alshehri",
    { note: "+966 55 ••• 2210", personId: "ag-nora" },
  ],
  [
    20,
    faisal,
    "roleChanged",
    "roles",
    "Huda Alshammari",
    {
      personId: "huda-s",
      changes: [
        change("role", word("agent"), word("supervisor")),
        change("team", null, "Billing"),
        change("seat", word("used"), word("free")),
      ],
    },
  ],
  [
    26,
    layla,
    "routingEdited",
    "routing",
    "VIP contacts",
    { changes: [change("priority", word("normal"), word("high"))] },
  ],
  [
    31,
    faisal,
    "queueStrategyChanged",
    "routing",
    "Billing",
    { changes: [change("strategy", word("ringAll"), word("roundRobin"))] },
  ],
  [
    50,
    layla,
    "userInvited",
    "people",
    "Rakan Almutlaq",
    { note: "Tech support", personId: "ag-rakan", changes: [change("role", null, word("agent"))] },
  ],
  [
    68,
    null,
    "sessionsSignedOut",
    "security",
    "Ahmed Alharbi",
    { note: word("passwordChanged"), personId: "ag-ahmed" },
  ],
  [
    96,
    layla,
    "profileUpdated",
    "settings",
    "Northstar Services",
    { changes: [change("supportEmail", "info@northstar.sa", "care@northstar.sa")] },
  ],
  [
    170,
    layla,
    "channelLimitChanged",
    "channels",
    "Nora Alshehri",
    { note: "WhatsApp", personId: "ag-nora", changes: [change("limit", "2", "3")] },
  ],
  [
    560,
    faisal,
    "userDeactivated",
    "people",
    "Majed Alanazi",
    { personId: "ag-majed-a", changes: [change("status", word("active"), word("deactivated"))] },
  ],
  [
    700,
    layla,
    "timeZoneChanged",
    "settings",
    "Northstar Services",
    { changes: [change("timeZone", "Asia/Dubai", "Asia/Riyadh")] },
  ],
  [820, layla, "teamCreated", "people", "Key accounts"],
];

export const auditAt = (now: number): AuditEntry[] =>
  audit.map(([hours, actor, action, area, target, rest], i) => ({
    id: `au-${i + 1}`,
    at: ago(now, hours),
    actor,
    action,
    area,
    target,
    from: actor && { city: "Riyadh", device: "Chrome · Windows" },
    changes: [],
    ...rest,
  }));
