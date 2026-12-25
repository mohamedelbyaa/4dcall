"use client";

import { useTranslations } from "next-intl";
import { teammateById } from "../../data/mock-data";
import type { Message } from "../../lib/types";
import { useAssigneeName } from "./use-assignee";

/** "Sara transferred this to Omar Khalid", with the handover note (Figma T3). */
export function TransferEvent({ event }: { event: Extract<Message, { kind: "transfer" }> }) {
  const t = useTranslations("Chat.assign");
  const nameOf = useAssigneeName();
  return (
    <li className="flex justify-center pt-6">
      <div className="flex max-w-md flex-col items-center gap-1 rounded-xl bg-surface-muted px-4 py-2 text-center text-micro">
        <p className="font-medium text-text-strong">
          {t("event", {
            from: teammateById(event.fromId)?.name.split(" ")[0] ?? "",
            to: nameOf(event.to),
          })}{" "}
          · <bdi>{event.time}</bdi>
        </p>
        {event.note && (
          <p className="text-text-muted">
            <bdi>“{event.note}”</bdi>
          </p>
        )}
      </div>
    </li>
  );
}
