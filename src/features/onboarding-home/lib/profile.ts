import { parsePhone } from "@/lib/phone";

/** Tabs of My profile. The first one is /profile itself. */
export const profileSections = ["personal", "notifications", "security", "preferences"] as const;
export type ProfileSection = (typeof profileSections)[number];

export interface Personal {
  fullName: string;
  /** What teammates and notifications show. */
  displayName: string;
  /** Set by an admin; read only here. */
  email: string;
  extension: string;
  /** E.164, or "" when not given. */
  mobile: string;
  jobTitle: string;
  /** A picture picked in this session. null = the initials. */
  photo: string | null;
}

export const startPages = ["home", "chat", "tickets", "live"] as const;
export const dateFormats = ["d MMM yyyy", "dd/MM/yyyy", "yyyy-MM-dd"] as const;
export const profileTimeZones = [
  "Asia/Riyadh",
  "Asia/Dubai",
  "Asia/Kuwait",
  "Africa/Cairo",
  "Europe/London",
] as const;

export interface Preferences {
  timeZone: (typeof profileTimeZones)[number];
  dateFormat: (typeof dateFormats)[number];
  timeFormat: "12" | "24";
  startPage: (typeof startPages)[number];
}

export const notificationEvents = [
  "mentions",
  "assigned",
  "slaRisk",
  "slaBreached",
  "missedCalls",
  "ticketUpdates",
  "statusChanged",
  "weeklyStats",
  "security",
] as const;
export type NotificationSetting = (typeof notificationEvents)[number];
export const notifyChannels = ["inApp", "email", "desktop"] as const;
export type NotifyChannel = (typeof notifyChannels)[number];

/** required / off = decided by an admin. none = this notification has no such channel. */
export type NotifyCell = boolean | "required" | "off" | "none";
export interface NotificationPrefs {
  events: Record<NotificationSetting, Record<NotifyChannel, NotifyCell>>;
  sound: boolean;
}

export interface Session {
  id: string;
  browser: string;
  os: string;
  phone: boolean;
  city: string;
  country?: string;
  /** ISO. null = in use now. */
  lastSeen: string | null;
  current: boolean;
}

export interface Profile {
  personal: Personal;
  preferences: Preferences;
  notifications: NotificationPrefs;
  sessions: Session[];
}

/** Turns one switch. What an admin decided stays as it is. */
export function setCell(
  prefs: NotificationPrefs,
  event: NotificationSetting,
  channel: NotifyChannel,
  on: boolean,
): NotificationPrefs {
  if (typeof prefs.events[event][channel] !== "boolean") return prefs;
  return {
    ...prefs,
    events: { ...prefs.events, [event]: { ...prefs.events[event], [channel]: on } },
  };
}

export const MAX_PHOTO = 2 * 1024 * 1024;
export function photoProblem(file: Pick<File, "type" | "size">): "type" | "size" | null {
  if (!["image/png", "image/jpeg"].includes(file.type)) return "type";
  return file.size > MAX_PHOTO ? "size" : null;
}

export type PersonalError = "required" | "tooShort" | "invalid";

/** Trims, and turns the mobile into E.164. */
export function checkPersonal(
  input: Personal,
):
  | { ok: true; value: Personal }
  | { ok: false; errors: Partial<Record<keyof Personal, PersonalError>> } {
  const errors: Partial<Record<keyof Personal, PersonalError>> = {};
  const value: Personal = {
    ...input,
    fullName: input.fullName.trim(),
    displayName: input.displayName.trim(),
    jobTitle: input.jobTitle.trim(),
    mobile: input.mobile.trim(),
  };
  if (!value.fullName) errors.fullName = "required";
  if (!value.displayName) errors.displayName = "required";
  if (value.mobile) {
    const phone = parsePhone(value.mobile);
    if ("e164" in phone) value.mobile = phone.e164;
    else errors.mobile = phone.problem;
  }
  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, value };
}

/** The rules the browser can check. "Not one of your last 3 passwords" only the server knows. */
export const passwordRules = {
  length: (p: string) => p.length >= 10,
  number: (p: string) => /\d/.test(p),
  uppercase: (p: string) => /\p{Lu}/u.test(p),
} as const;
export type PasswordRule = keyof typeof passwordRules;

export const strongPassword = (p: string) =>
  Object.values(passwordRules).every((passes) => passes(p));
