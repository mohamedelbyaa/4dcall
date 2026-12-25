"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import {
  CallRemove,
  Chart2,
  Clock,
  MessageText,
  Ticket,
  Timer1,
  UserTag,
  Warning2,
  type AppIcon,
} from "@/components/icons";
import { formatDuration, formatNumber } from "@/lib/format";
import { formatPhone } from "@/lib/phone";
import type { AppNotification, NotificationEvent } from "../lib/notifications";

export const notificationIcon: Record<NotificationEvent["kind"], AppIcon> = {
  mention: MessageText,
  assigned: UserTag,
  firstReplyDue: Timer1,
  missedCall: CallRemove,
  ticketWaiting: Ticket,
  statusChanged: Clock,
  resolutionOverdue: Warning2,
  weeklyStats: Chart2,
};

const bdi = (chunks: ReactNode) => <bdi>{chunks}</bdi>;

/** The two lines of a notification: what happened, and what it is about. */
export function useNotificationText() {
  const t = useTranslations("Notifications");
  const channel = useTranslations("Chat.badge");
  const status = useTranslations("Softphone.status");
  const reason = useTranslations("AccountMenu.reasons");
  return (n: AppNotification): { title: ReactNode; line: ReactNode } => {
    switch (n.kind) {
      case "mention":
        return {
          title: t.rich("text.mention", { name: n.by, bdi }),
          line: (
            <>
              <bdi>“{n.text}”</bdi> · <bdi className="inline-block">{n.about}</bdi>
            </>
          ),
        };
      case "assigned":
        return {
          title: t("text.assigned"),
          line: (
            <>
              <bdi>{n.contact}</bdi> · {channel(n.channel)} · <bdi>{n.team}</bdi>
            </>
          ),
        };
      case "firstReplyDue":
        return {
          title: t("text.firstReplyDue", { count: n.minutes }),
          line: (
            <>
              <bdi>{n.contact}</bdi> · {channel(n.channel)} · {t("text.atRisk")}
            </>
          ),
        };
      case "missedCall":
        return {
          title:
            n.voicemailSec === undefined
              ? t("text.missedCall")
              : t.rich("text.missedVoicemail", { time: formatDuration(n.voicemailSec), bdi }),
          line: (
            <>
              <bdi dir="ltr">{formatPhone(n.phone)}</bdi>
              {n.voicemailSec !== undefined && <> · {t("text.transcript")}</>}
            </>
          ),
        };
      case "ticketWaiting":
        return {
          title: t.rich("text.ticketWaiting", { ticket: n.ticket, bdi }),
          line: t.rich("text.updatedBy", { name: n.by, bdi }),
        };
      case "statusChanged":
        return {
          title: t("text.statusChanged", { status: status(n.status) }),
          line: (
            <>
              {t.rich("text.bySupervisor", { name: n.by, bdi })}
              {n.reason && <> · {t("text.reason", { reason: reason(n.reason) })}</>}
            </>
          ),
        };
      case "resolutionOverdue":
        return {
          title: t.rich("text.resolutionOverdue", { ticket: n.ticket, bdi }),
          line: (
            <>
              {t("text.breached")} · <bdi>{n.team}</bdi>
            </>
          ),
        };
      case "weeklyStats":
        return {
          title: t("text.weeklyStats"),
          line: t.rich("text.weeklyLine", {
            handled: formatNumber(n.handled),
            time: formatDuration(n.handleSec),
            bdi,
          }),
        };
    }
  };
}
