"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { formatDuration } from "@/lib/format";
import { ACW_SECONDS } from "../../../lib/machine";
import { formatClock, secondsSince } from "../../../lib/format";
import { partyLabel } from "../../../lib/party";
import { useDispatch } from "../../../lib/store";
import { OUTCOMES, type View } from "../../../lib/types";
import { useNow } from "../../../hooks/use-now";
import { ActionButton } from "../action-button";
import { CardShell, Eyebrow, ProgressLine } from "../card-shell";

/** Figma "State=After-call work" (665:3130). Ends by itself when the time runs out. */
export function AfterCallWorkCard({ view }: { view: Extract<View, { kind: "acw" }> }) {
  const t = useTranslations("Softphone");
  const dispatch = useDispatch();
  const now = useNow();
  const left = Math.max(0, ACW_SECONDS - secondsSince(view.endedAt, now));
  const { call } = view;

  return (
    <CardShell label={t("acw.title")}>
      <Eyebrow
        dotClass="bg-status-acw"
        end={
          <span className="text-mini font-medium text-status-acw tabular-nums">
            {t("acw.left", { time: formatDuration(left) })}
          </span>
        }
      >
        {t("acw.title")}
      </Eyebrow>
      <ProgressLine value={left / ACW_SECONDS} barClass="bg-status-acw" />
      <p className="w-full truncate text-body-xxs font-medium text-text-strong">
        {[
          partyLabel(call.party),
          formatClock(view.durationSec),
          call.queue && t("queueVoice", { queue: call.queue }),
        ]
          .filter(Boolean)
          .join(" · ")}
      </p>
      <fieldset className="flex w-full flex-col gap-2">
        <legend className="pb-2 text-mini text-text-muted">{t("acw.outcome")}</legend>
        <div className="flex flex-wrap gap-1.5">
          {OUTCOMES.map((o) => (
            <button
              key={o}
              type="button"
              aria-pressed={view.outcome === o}
              onClick={() => dispatch({ type: "setOutcome", outcome: o })}
              className={cn(
                "rounded-full px-3 py-1 text-mini font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                view.outcome === o
                  ? "bg-call-accept text-call-accept-fg"
                  : "bg-page text-text-strong hover:bg-surface-muted",
              )}
            >
              {t(`acw.outcomes.${o}`)}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="w-full">
        <span className="sr-only">{t("acw.note")}</span>
        <textarea
          rows={1}
          value={view.note}
          onChange={(e) => dispatch({ type: "setNote", note: e.target.value })}
          placeholder={t("acw.note")}
          className="field-sizing-content min-h-11 w-full resize-none rounded-[10px] border border-line bg-page px-3 py-3 text-body-xxs text-text-strong outline-none placeholder:text-text-muted focus-visible:ring-2 focus-visible:ring-ring/40"
        />
      </label>
      <ActionButton
        tone="accept"
        className="w-full flex-none"
        onClick={() => dispatch({ type: "finishAcw" })}
      >
        {t("acw.done")}
      </ActionButton>
    </CardShell>
  );
}
