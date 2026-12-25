import type { AgentStatus, BreakReason } from "@/features/voice-telephony";

/** What a notification says. Names and numbers stay data; the words are translated when shown. */
export type NotificationEvent =
  | { kind: "mention"; by: string; text: string; about: string }
  | { kind: "assigned"; contact: string; channel: "call" | "whatsapp" | "instagram"; team: string }
  | { kind: "firstReplyDue"; contact: string; channel: "whatsapp" | "instagram"; minutes: number }
  /** `voicemailSec` missing = the caller left no message. */
  | { kind: "missedCall"; phone: string; voicemailSec?: number }
  | { kind: "ticketWaiting"; ticket: string; by: string }
  | { kind: "statusChanged"; status: AgentStatus; by: string; reason?: BreakReason }
  | { kind: "resolutionOverdue"; ticket: string; team: string }
  | { kind: "weeklyStats"; handled: number; handleSec: number };

export type AppNotification = NotificationEvent & {
  id: string;
  at: string;
  read: boolean;
  /** What it is about. Missing = nothing to open. */
  href?: string;
};

/** Filter on the page (Figma N2). */
export const notificationTypes = [
  "mentions",
  "assigned",
  "calls",
  "tickets",
  "status",
  "reports",
] as const;
export type NotificationType = (typeof notificationTypes)[number];

const typeOfKind: Record<NotificationEvent["kind"], NotificationType> = {
  mention: "mentions",
  assigned: "assigned",
  firstReplyDue: "assigned",
  missedCall: "calls",
  ticketWaiting: "tickets",
  resolutionOverdue: "tickets",
  statusChanged: "status",
  weeklyStats: "reports",
};
export const typeOf = (n: AppNotification) => typeOfKind[n.kind];

/** Tabs of the header panel (Figma N1). Alerts = something is late, missed, or changed for you. */
export const panelTabs = ["all", "mentions", "assigned", "alerts"] as const;
export type PanelTab = (typeof panelTabs)[number];

const alerts: NotificationEvent["kind"][] = [
  "firstReplyDue",
  "missedCall",
  "resolutionOverdue",
  "statusChanged",
];

export function inTab(n: AppNotification, tab: PanelTab): boolean {
  if (tab === "all") return true;
  if (tab === "alerts") return alerts.includes(n.kind);
  return n.kind === (tab === "mentions" ? "mention" : "assigned");
}

export const unreadCount = (items: AppNotification[]) => items.filter((n) => !n.read).length;

export function countByType(items: AppNotification[]): Record<NotificationType, number> {
  const counts = Object.fromEntries(notificationTypes.map((t) => [t, 0])) as Record<
    NotificationType,
    number
  >;
  for (const n of items) counts[typeOf(n)]++;
  return counts;
}

/** Neighbours with the same key, in order: the items are already newest first. */
export function groupBy<T, K>(items: T[], keyOf: (item: T) => K): { key: K; items: T[] }[] {
  const groups: { key: K; items: T[] }[] = [];
  for (const item of items) {
    const key = keyOf(item);
    const last = groups.at(-1);
    if (last && last.key === key) last.items.push(item);
    else groups.push({ key, items: [item] });
  }
  return groups;
}
