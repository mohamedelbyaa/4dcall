import { canManage, settingsSections, type OrgViewer } from "@/features/organization";
import type {
  HoursSettings,
  NotifyEvent,
  QuickReply,
  Recipient,
  RecordingSettings,
  Shift,
  TagItem,
  TagSettings,
  WorkDay,
} from "./types";
import { recipients, retained } from "./types";

/** docs/08: Owner and Admin open everything. A Supervisor keeps quick replies, and tags if allowed. */
export function visibleSections(viewer: OrgViewer, tags: TagSettings) {
  if (canManage(viewer)) return [...settingsSections];
  if (viewer.role !== "supervisor") return [];
  return settingsSections.filter((s) => s === "replies" || (s === "tags" && tags.supervisors));
}

const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

/** Both shifts end after they start, and the second starts after the first ends. */
export function shiftsProblem(shifts: Shift[]): "order" | "overlap" | null {
  if (shifts.some((s) => !s.from || !s.to || minutes(s.to) <= minutes(s.from))) return "order";
  const [first, second] = shifts;
  return second && minutes(second.from) < minutes(first.to) ? "overlap" : null;
}

export const hoursValid = (hours: HoursSettings) =>
  hours.days.every((d) => !d.open || shiftsProblem(d.shifts) === null);

/** The second shift starts an hour after a first one that is cut in the middle. */
export function splitShift({ from, to }: Shift): Shift[] {
  const clock = (m: number) =>
    `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  const start = minutes(from);
  const end = minutes(to);
  if (end - start < 180) return [{ from, to }];
  const middle = Math.floor((start + end) / 2 / 60) * 60;
  return [
    { from, to: clock(middle) },
    { from: clock(middle + 60), to },
  ];
}

/** First and last open day, and the widest hours. Null = closed all week. */
export function hoursSummary(days: WorkDay[]) {
  const open = days.filter((d) => d.open);
  if (open.length === 0) return null;
  const shifts = open.flatMap((d) => d.shifts);
  return {
    first: open[0].day,
    last: open[open.length - 1].day,
    from: shifts.map((s) => s.from).sort()[0],
    to: shifts
      .map((s) => s.to)
      .sort()
      .reverse()[0],
  };
}

/** Days of a holiday, both ends included. */
export const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000) + 1;

export const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** The other tag takes over everything this one was on. */
export function mergeTag(items: TagItem[], from: string, into: string): TagItem[] {
  const gone = items.find((t) => t.id === from);
  if (!gone || from === into || !items.some((t) => t.id === into)) return items;
  return items
    .filter((t) => t.id !== from)
    .map((t) =>
      t.id === into
        ? { ...t, uses: t.uses + gone.uses, on: [...new Set([...t.on, ...gone.on])] }
        : t,
    );
}

/** "{first_name}" → "first_name", each once. */
export const variablesOf = (text: string) => [
  ...new Set([...text.matchAll(/\{([a-z_]+)\}/g)].map((m) => m[1])),
];

export function shortcutProblem(shortcut: string, id: string, items: QuickReply[]) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(shortcut)) return "format";
  return items.some((r) => r.id !== id && r.shortcut === shortcut) ? "taken" : null;
}

export function move<T>(list: T[], index: number, by: -1 | 1): T[] {
  const to = index + by;
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  [next[index], next[to]] = [next[to], next[index]];
  return next;
}

/** Data that would be deleted earlier than today. */
export const shortened = (before: RecordingSettings, after: RecordingSettings) =>
  retained.filter((key) => Number(after.keep[key]) < Number(before.keep[key]));

/** The person an event is about, and the people who may be told as well. */
const about: Record<NotifyEvent, Recipient> = {
  mention: "mentioned",
  assigned: "assignee",
  slaSoon: "assignee",
  slaMissed: "assignee",
  missedCall: "queueMembers",
  voicemail: "queueMembers",
  ticketUpdate: "followers",
  statusChanged: "agent",
  weeklyStats: "agent",
  channelDown: "admins",
  numberNoFlow: "admins",
  exportReady: "exporter",
  deletionSoon: "owner",
  accountLocked: "user",
};
export const recipientsFor = (event: NotifyEvent) =>
  recipients.filter(
    (r) => r === about[event] || r === "supervisor" || r === "admins" || r === "owner",
  );
