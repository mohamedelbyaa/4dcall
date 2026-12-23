"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { roughTime, type Sla, type SlaState } from "../lib/sla";
import type { Priority, TicketStatus } from "../lib/types";

const statusBadge = {
  new: "warning",
  open: "neutral",
  inProgress: "neutral",
  waiting: "warning",
  resolved: "positive",
  closed: "neutral",
} as const satisfies Record<TicketStatus, string>;

const priorityBadge = {
  urgent: "negative",
  high: "warning",
  normal: "neutral",
  low: "neutral",
} as const satisfies Record<Priority, string>;

export const slaBadge = {
  onTrack: "neutral",
  atRisk: "warning",
  overdue: "negative",
  paused: "neutral",
  met: "positive",
  missed: "negative",
} as const satisfies Record<SlaState, string>;

export function StatusBadge({ status }: { status: TicketStatus }) {
  const t = useTranslations("Tickets");
  return <Badge variant={statusBadge[status]}>{t(`status.${status}`)}</Badge>;
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  const t = useTranslations("Tickets");
  return <Badge variant={priorityBadge[priority]}>{t(`priority.${priority}`)}</Badge>;
}

/** "4 hours left", "20 minutes late", "Paused" … */
export function useSlaText() {
  const t = useTranslations("Tickets.sla");
  return ({ state, left }: Sla) => {
    const { unit, count } = roughTime(left);
    return t(state, { time: t(unit, { count }) });
  };
}

export function SlaBadge({ sla }: { sla: Sla }) {
  const text = useSlaText();
  return <Badge variant={slaBadge[sla.state]}>{text(sla)}</Badge>;
}
