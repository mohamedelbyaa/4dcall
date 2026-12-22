import type { Priority, Ticket, TicketStatus } from "./types";

const HOUR = 3_600_000;
/** Mock policy: the real targets come from the SLA policy that matches the ticket (MOD-13). */
const target = { firstResponse: 4 * HOUR, resolution: 24 * HOUR };
/** A higher priority tightens the SLA (Settings · Ticket settings). */
const factor: Record<Priority, number> = { urgent: 0.25, high: 0.5, normal: 1, low: 2 };
/** Warn when 80% of the target is used (MOD-13). */
const AT_RISK = 0.2;

export const isDone = (status: TicketStatus) => status === "resolved" || status === "closed";

const iso = (ms: number) => new Date(ms).toISOString();
const later = (date: string, ms: number) => iso(Date.parse(date) + ms);

export function dueTimes(createdAt: number, priority: Priority) {
  return {
    firstResponseDue: iso(createdAt + target.firstResponse * factor[priority]),
    resolutionDue: iso(createdAt + target.resolution * factor[priority]),
  };
}

/** Moves the due times to another priority's targets, keeping the paused time already added. */
export function withPriority(t: Ticket, priority: Priority): Ticket {
  const change = factor[priority] - factor[t.priority];
  return {
    ...t,
    priority,
    firstResponseDue: later(t.firstResponseDue, target.firstResponse * change),
    resolutionDue: later(t.resolutionDue, target.resolution * change),
  };
}

/** The clock stops while waiting on the customer and once resolved; going on adds that time back. */
export function withStatus(t: Ticket, status: TicketStatus, now: number): Ticket {
  const stoppedAt = t.waitingSince ?? (isDone(status) ? null : t.resolvedAt);
  const pause = stoppedAt ? now - Date.parse(stoppedAt) : 0;
  return {
    ...t,
    status,
    firstResponseDue: later(t.firstResponseDue, pause),
    resolutionDue: later(t.resolutionDue, pause),
    waitingSince: status === "waiting" ? iso(now) : null,
    resolvedAt: isDone(status) ? (t.resolvedAt ?? iso(now)) : null,
  };
}

export type SlaState = "onTrack" | "atRisk" | "overdue" | "paused" | "met" | "missed";

export interface Sla {
  state: SlaState;
  /** What the clock runs for: the first answer, then the resolution. */
  target: "firstResponse" | "resolution";
  due: string;
  /** ms until the due time; negative = late by that much. */
  left: number;
  /** Time left, 0–100. */
  percent: number;
}

export function slaOf(t: Ticket, now: number): Sla {
  const answered = t.firstRespondedAt !== null || isDone(t.status);
  const due = answered ? t.resolutionDue : t.firstResponseDue;
  const until = Date.parse(due);
  const at = Date.parse(t.resolvedAt ?? t.waitingSince ?? iso(now));
  const left = until - at;
  const total = until - Date.parse(t.createdAt);
  const share = Math.min(1, Math.max(0, left / total));
  const state: SlaState = isDone(t.status)
    ? left >= 0
      ? "met"
      : "missed"
    : t.status === "waiting"
      ? "paused"
      : left < 0
        ? "overdue"
        : share <= AT_RISK
          ? "atRisk"
          : "onTrack";
  return {
    state,
    target: answered ? "resolution" : "firstResponse",
    due,
    left,
    percent: Math.round(share * 100),
  };
}

/** Rounded to the largest unit that says enough: 35 minutes, 4 hours, 2 days. */
export function roughTime(ms: number): { unit: "minutes" | "hours" | "days"; count: number } {
  const minutes = Math.max(1, Math.round(Math.abs(ms) / 60_000));
  if (minutes < 60) return { unit: "minutes", count: minutes };
  const hours = Math.round(minutes / 60);
  if (hours < 48) return { unit: "hours", count: hours };
  return { unit: "days", count: Math.round(hours / 24) };
}
