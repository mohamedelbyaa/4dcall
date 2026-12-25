"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { openConversations } from "../../data/mock-data";
import type { PresenceStatus, Teammate } from "../../lib/types";

export const presenceDot: Record<PresenceStatus, string> = {
  available: "bg-status-available",
  "on-call": "bg-negative-line",
  break: "bg-status-busy",
  offline: "bg-status-offline",
};

/** "● Available · 3 open". */
export function Presence({ member, team }: { member: Teammate; team?: boolean }) {
  const t = useTranslations("Chat");
  return (
    <span className="flex items-center gap-1.5 text-micro text-text-muted">
      <span className={cn("size-[7px] shrink-0 rounded-full", presenceDot[member.status])} />
      <span className="truncate">
        {t(`internal.presence.${member.status}`)}
        {member.status !== "offline" && (
          <> · {t("assign.open", { count: openConversations[member.id] ?? 0 })}</>
        )}
        {team && (
          <>
            {" "}
            · <bdi>{member.team}</bdi>
          </>
        )}
      </span>
    </span>
  );
}
