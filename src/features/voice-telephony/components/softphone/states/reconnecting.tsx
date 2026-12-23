"use client";

import { useTranslations } from "next-intl";
import { WifiSquare } from "@/components/icons";
import { secondsSince } from "../../../lib/format";
import { useDispatch } from "../../../lib/store";
import type { Reconnect } from "../../../lib/types";
import { RETRY_EVERY_SEC } from "../../../hooks/use-call-simulator";
import { useNow } from "../../../hooks/use-now";
import { ActionButton } from "../action-button";
import { StateIcon } from "../caller-avatar";
import { CardShell, PartyText, ProgressLine } from "../card-shell";
import { Note } from "../note";

/** Figma "State=Reconnecting" (665:3191). */
export function ReconnectingCard({ reconnect }: { reconnect: Reconnect }) {
  const t = useTranslations("Softphone");
  const dispatch = useDispatch();
  const now = useNow();
  const left = Math.max(0, Math.ceil((reconnect.nextAt - now) / 1000));
  const waited = secondsSince(reconnect.nextAt - RETRY_EVERY_SEC * 1000, now);

  return (
    <CardShell
      label={t("reconnecting.title")}
      className="animate-in fade-in slide-in-from-bottom-2"
    >
      <div className="flex w-full items-center gap-3" aria-live="polite">
        <StateIcon tone="hold">
          <WifiSquare className="size-5" />
        </StateIcon>
        <PartyText
          name={t("reconnecting.title")}
          lines={[
            t("reconnecting.attempt", { attempt: reconnect.attempt, of: reconnect.of, sec: left }),
          ]}
        />
      </div>
      <ProgressLine value={waited / RETRY_EVERY_SEC} barClass="bg-call-hold" />
      <Note tone="hold">{t("reconnecting.hint")}</Note>
      <ActionButton
        tone="quiet"
        className="w-full flex-none"
        onClick={() => dispatch({ type: "retryScheduled", now: Date.now(), retryInSec: 0 })}
      >
        {t("reconnecting.retry")}
      </ActionButton>
    </CardShell>
  );
}
