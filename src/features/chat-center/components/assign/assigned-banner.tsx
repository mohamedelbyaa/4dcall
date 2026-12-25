"use client";

import { useTranslations } from "next-intl";
import { TickCircle } from "@/components/icons";
import { useAssignment, useInternal } from "../../lib/internal-store";
import { useAssigneeName } from "./use-assignee";

/** Above a thread this user handed over (Figma T3): who has it now, and whether they follow it. */
export function AssignedBanner({ conversationId }: { conversationId: string }) {
  const t = useTranslations("Chat.assign");
  const nameOf = useAssigneeName();
  const { to, following = false } = useAssignment(conversationId);
  const follow = useInternal((s) => s.follow);
  if (!to) return null;
  return (
    <div className="mx-5 mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl border border-line bg-surface-muted px-3.5 py-2.5 text-mini">
      <p className="font-medium">{t("banner", { name: nameOf(to) })}</p>
      <button
        type="button"
        aria-pressed={following}
        onClick={() => follow(conversationId, !following)}
        className="flex items-center gap-1 rounded-md font-medium text-accent-text outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        {t(following ? "following" : "follow")}
        {following && <TickCircle className="size-3.5" />}
      </button>
    </div>
  );
}
