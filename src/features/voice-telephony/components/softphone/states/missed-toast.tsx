"use client";

import { useTranslations } from "next-intl";
import { CallRemove } from "@/components/icons";
import { RING_TIMEOUT_SEC } from "../../../lib/machine";
import { useDispatch } from "../../../lib/store";
import { CardShell } from "../card-shell";

/** Figma "State=Missed toast" (665:3268): a queue call rang out and the agent was set to Away. */
export function MissedToast({ queue }: { queue: string }) {
  const t = useTranslations("Softphone");
  const dispatch = useDispatch();
  return (
    <CardShell
      label={t("missed.title", { queue })}
      className="animate-in flex-row items-center gap-3 py-3 fade-in slide-in-from-bottom-2"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-negative/15 text-negative">
        <CallRemove className="size-4" />
      </span>
      <div className="min-w-0 flex-1" role="status">
        <p className="truncate font-heading text-body-xxs font-semibold text-text-strong">
          {t("missed.title", { queue })}
        </p>
        <p className="truncate text-micro text-text-muted">
          {t("missed.detail", { sec: RING_TIMEOUT_SEC })}
        </p>
      </div>
      <button
        type="button"
        onClick={() => dispatch({ type: "setStatus", status: "available" })}
        className="shrink-0 rounded-md px-1 text-mini font-medium text-positive outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50 dark:text-call-accept"
      >
        {t("missed.setAvailable")}
      </button>
    </CardShell>
  );
}
