import type { OrgViewer, SettingsSection } from "@/features/organization";
import type { TicketCategory } from "@/features/tickets";

// Settings (MOD-10, sitemap 14.x): the shared rules other modules read.

/** 0 = Sunday, the first day of the Saudi week. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** "08:00" to "17:00", in the organization's time zone. */
export interface Shift {
  from: string;
  to: string;
}

export interface WorkDay {
  day: Weekday;
  open: boolean;
  /** One, or two for a split shift. Kept while the day is closed. */
  shifts: Shift[];
}

export const officialHolidays = ["founding", "fitr", "adha", "national"] as const;

export interface Holiday {
  id: string;
  /** Preloaded for Saudi Arabia: the screen has its name. Null = added here, with `name`. */
  official: (typeof officialHolidays)[number] | null;
  name: string;
  /** Days, e.g. "2027-02-22". Both are included. */
  from: string;
  to: string;
  addedBy: string | null;
}

export interface HoursSettings {
  days: WorkDay[];
  holidays: Holiday[];
}

export const slaRules = ["default", "billing", "vip"] as const;
export type SlaRule = (typeof slaRules)[number];

export interface CategorySetting extends TicketCategory {
  sla: SlaRule;
  /** Tickets in the last 30 days. */
  tickets: number;
}

export interface TicketSettings {
  categories: CategorySetting[];
  escalate: boolean;
  reopen: boolean;
  autoClose: boolean;
}

export const tagColors = [1, 2, 3, 4, "negative", "context"] as const;
export type TagColor = (typeof tagColors)[number];
export const tagTargets = ["contacts", "conversations", "tickets", "calls"] as const;
export type TagTarget = (typeof tagTargets)[number];

export interface TagItem {
  id: string;
  name: string;
  color: TagColor;
  on: TagTarget[];
  /** Times used in the last 30 days. */
  uses: number;
  createdBy: string;
}

export interface TagSettings {
  items: TagItem[];
  supervisors: boolean;
  agents: boolean;
}

export const replyChannels = ["voice", "whatsapp", "instagram", "messenger", "webchat"] as const;
export type ReplyChannel = (typeof replyChannels)[number];

export interface QuickReply {
  id: string;
  /** Without the slash. */
  shortcut: string;
  title: string;
  lang: "ar" | "en";
  /** Empty = every channel. */
  channels: ReplyChannel[];
  text: string;
  uses: number;
}

export interface ReplySettings {
  items: QuickReply[];
}

export const nextSteps = ["none", "task", "ticket", "tagContact", "tagCall", "retry"] as const;
export type NextStep = (typeof nextSteps)[number];

export interface Disposition {
  id: string;
  name: string;
  means: string;
  next: NextStep;
  calls: number;
}

export const afterCallSeconds = ["30", "60", "120", "300"] as const;

export interface DispositionSettings {
  /** In the order agents see them. */
  codes: Disposition[];
  required: boolean;
  suggest: boolean;
  maxSeconds: (typeof afterCallSeconds)[number];
}

export const fieldTargets = ["contact", "conversation", "ticket"] as const;
export const fieldTypes = ["text", "select", "number", "date"] as const;

export interface CustomField {
  id: string;
  name: string;
  on: (typeof fieldTargets)[number];
  type: (typeof fieldTypes)[number];
  /** Only for a select. */
  options: string[];
  /** What to type, or the unit. */
  hint: string;
  required: boolean;
  inPanel: boolean;
}

export interface FieldSettings {
  items: CustomField[];
}

export const transcriptReaders = ["team", "admins"] as const;
export const transcriptLanguages = ["both", "ar", "en"] as const;
export const retentionMonths = ["3", "6", "12", "24", "36", "60"] as const;
export const retained = ["recordings", "transcripts", "conversations"] as const;
export type Retained = (typeof retained)[number];
export type Months = (typeof retentionMonths)[number];

export interface RecordingSettings {
  record: boolean;
  languages: (typeof transcriptLanguages)[number];
  summary: boolean;
  voicemail: boolean;
  readers: (typeof transcriptReaders)[number];
  keep: Record<Retained, Months>;
}

export const recipients = [
  "mentioned",
  "assignee",
  "queueMembers",
  "followers",
  "agent",
  "exporter",
  "user",
  "supervisor",
  "admins",
  "owner",
] as const;
export type Recipient = (typeof recipients)[number];

export const notifyGroups = {
  work: ["mention", "assigned", "slaSoon", "slaMissed"],
  calls: ["missedCall", "voicemail"],
  team: ["ticketUpdate", "statusChanged", "weeklyStats"],
  admin: ["channelDown", "numberNoFlow", "exportReady", "deletionSoon", "accountLocked"],
} as const;
export type NotifyGroup = keyof typeof notifyGroups;
export type NotifyEvent = (typeof notifyGroups)[NotifyGroup][number];

export interface NotifyRule {
  to: Recipient[];
  /** Null = never sent there: a locked account can't open the app. */
  inApp: boolean | null;
  email: boolean;
  /** Whether people can turn off their own copy. Some alerts are always required. */
  optional: boolean | "required" | "requiredForSupervisors";
}

export interface NotificationSettings {
  events: Record<NotifyEvent, NotifyRule>;
  quietHours: boolean;
}

export interface Settings {
  hours: HoursSettings;
  tickets: TicketSettings;
  tags: TagSettings;
  replies: ReplySettings;
  dispositions: DispositionSettings;
  fields: FieldSettings;
  recording: RecordingSettings;
  notifications: NotificationSettings;
}

/** Who saved a page last. Null = still as 4DCall delivered it. */
export type LastSaved = { by: string; at: string } | null;

export type SettingsData =
  | { access: "none" }
  | {
      /** some = a Supervisor, who keeps the replies and maybe the tags. */
      access: "manage" | "some";
      viewer: OrgViewer;
      timeZone: string;
      now: number;
      /** Only the pages this user may open. */
      sections: SettingsSection[];
      settings: Partial<Settings>;
      saved: Partial<Record<SettingsSection, LastSaved>>;
      teams: string[];
      queues: number;
      /** Published call flows that check the hours. */
      flows: number;
    };
export type LoadedSettings = Exclude<SettingsData, { access: "none" }>;
