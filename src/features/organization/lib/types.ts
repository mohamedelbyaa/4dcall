// Organization & access (MOD-09). Screens depend only on these types; the mock behind services/
// is replaced by the API client later.

export const roles = ["owner", "admin", "supervisor", "agent"] as const;
/** The four fixed roles of P1 (docs/08_permissions_matrix.md). */
export type Role = (typeof roles)[number];

export interface OrgViewer {
  id: string;
  name: string;
  role: Role;
  /** Null = the management, who belong to no team. */
  team: string | null;
}

export const personStatuses = ["active", "invited", "deactivated"] as const;
export type PersonStatus = (typeof personStatuses)[number];

export interface Person {
  id: string;
  name: string;
  email: string;
  role: Role;
  team: string | null;
  status: PersonStatus;
  /** When the invite was sent, or the user was deactivated. ISO. */
  statusAt: string | null;
  /** Null = never signed in. ISO. */
  lastActiveAt: string | null;
}

export interface Team {
  id: string;
  name: string;
  departmentId: string;
  supervisorId: string;
}

export interface Department {
  id: string;
  name: string;
}

export interface OrgProfile {
  name: string;
  /** What customers see. */
  publicName: string;
  description: string;
  industry: Industry;
  size: CompanySize;
  website: string;
  supportEmail: string;
  country: Country;
  timeZone: TimeZone;
  workWeek: WorkWeek;
  currency: Currency;
  language: Language;
  dateFormat: DateFormat;
}

export const industries = [
  "retail",
  "healthcare",
  "education",
  "finance",
  "logistics",
  "other",
] as const;
export type Industry = (typeof industries)[number];
export const companySizes = ["1-50", "51-200", "201-500", "501+"] as const;
export type CompanySize = (typeof companySizes)[number];
export const countries = ["sa", "ae", "kw", "qa", "bh", "om"] as const;
export type Country = (typeof countries)[number];
export const timeZones = [
  "Asia/Riyadh",
  "Asia/Dubai",
  "Asia/Kuwait",
  "Asia/Qatar",
  "Asia/Bahrain",
  "Asia/Muscat",
] as const;
export type TimeZone = (typeof timeZones)[number];
export const workWeeks = ["sunThu", "monFri", "satThu"] as const;
export type WorkWeek = (typeof workWeeks)[number];
export const currencies = ["SAR", "AED", "KWD", "QAR", "BHD", "OMR", "USD"] as const;
export type Currency = (typeof currencies)[number];
export const languages = ["ar", "en"] as const;
export type Language = (typeof languages)[number];
export const dateFormats = ["dmy", "mdy", "ymd"] as const;
export type DateFormat = (typeof dateFormats)[number];

export interface OrgAccount {
  id: string;
  address: string;
  plan: string;
  seats: number;
  createdAt: string;
  createdBy: string;
  /** Set once the owner asked to delete the organization. ISO. */
  deleteOn: string | null;
}

export const auditAreas = [
  "people",
  "roles",
  "live",
  "routing",
  "security",
  "settings",
  "channels",
] as const;
export type AuditArea = (typeof auditAreas)[number];

/** Pages of Settings (MOD-10). Saving one writes one line to the log. */
export const settingsSections = [
  "hours",
  "tickets",
  "tags",
  "replies",
  "dispositions",
  "fields",
  "recording",
  "notifications",
] as const;
export type SettingsSection = (typeof settingsSections)[number];

export type AuditAction =
  | `${SettingsSection}Settings`
  | "userInvited"
  | "inviteResent"
  | "liveListened"
  | "liveWhispered"
  | "liveBarged"
  | "agentStateChanged"
  | "roleChanged"
  | "teamChanged"
  | "routingEdited"
  | "queueStrategyChanged"
  | "userDeactivated"
  | "userRestored"
  | "sessionsSignedOut"
  | "profileUpdated"
  | "timeZoneChanged"
  | "channelLimitChanged"
  | "teamCreated"
  | "teamUpdated"
  | "departmentCreated"
  | "ownershipTransferred"
  | "deletionRequested"
  | "deletionCancelled";

export interface AuditChange {
  field:
    | "role"
    | "team"
    | "seat"
    | "priority"
    | "strategy"
    | "supportEmail"
    | "limit"
    | "timeZone"
    | "status";
  from: AuditValue;
  to: AuditValue;
}

/** A word the screen translates, or a name or value shown as it is. Null = nothing. */
export type AuditValue = { word: string } | string | null;

/** One line of the log. Entries are written by the server and can't be edited or deleted. */
export interface AuditEntry {
  id: string;
  at: string;
  /** Null = the system itself. */
  actor: { name: string; role: Role } | null;
  action: AuditAction;
  area: AuditArea;
  /** Who or what was changed. */
  target: string;
  /** One more fact, e.g. a phone number or the reason. */
  note?: AuditValue;
  personId?: string;
  /** Where the request came from. */
  from: { city: string; device: string } | null;
  changes: AuditChange[];
}

interface OrgContext {
  viewer: OrgViewer;
  timeZone: string;
  now: number;
}
type NoAccess = { access: "none" };

export type ProfileData =
  | NoAccess
  | (OrgContext & {
      access: "manage";
      profile: OrgProfile;
      account: OrgAccount;
      people: Person[];
      teams: Team[];
      /** Null = the number couldn't be read. */
      queues: { total: number; short: number };
      channels: { connected: string[] };
      audit: AuditEntry[];
    });

export type PeopleData =
  | NoAccess
  | (OrgContext & {
      /** view = a Supervisor, own team only. */
      access: "manage" | "view";
      orgName: string;
      people: Person[];
      teams: string[];
      seats: number;
    });

export interface TeamQueue {
  id: string;
  name: string;
  team: string;
  channels: string[];
}

export type TeamsData =
  | NoAccess
  | (OrgContext & {
      access: "manage" | "view";
      teams: Team[];
      departments: Department[];
      people: Person[];
      queues: TeamQueue[];
    });

export type RolesData = NoAccess | (OrgContext & { access: "manage"; people: Person[] });

export type AuditData = NoAccess | (OrgContext & { access: "manage"; entries: AuditEntry[] });

export interface InviteInput {
  name: string;
  email: string;
  role: Role;
  team: string | null;
}
export type InviteResult =
  { ok: true; person: Person } | { ok: false; reason: "emailTaken" | "noSeats" };

export interface TeamInput {
  name: string;
  departmentId: string;
  supervisorId: string;
}
export type SaveTeamResult = { ok: true } | { ok: false; reason: "nameTaken" };
