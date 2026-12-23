"use client";

import { useTranslations } from "next-intl";
import { formatClock, secondsSince } from "../../../lib/format";
import { partyLabel } from "../../../lib/party";
import { useDispatch } from "../../../lib/store";
import type { View } from "../../../lib/types";
import { useNow } from "../../../hooks/use-now";
import { ActionButton, ActionRow } from "../action-button";
import { CallerAvatar } from "../caller-avatar";
import { CardShell, PartyText } from "../card-shell";
import { Note } from "../note";
import { EndCallButton } from "../round-icon-button";

/** Figma "State=Transfer failed" (663:3417). */
export function TransferFailedCard({ view }: { view: Extract<View, { kind: "transferFailed" }> }) {
  const t = useTranslations("Softphone");
  const dispatch = useDispatch();
  const now = useNow();

  return (
    <CardShell label={t("transferFailed.label")}>
      <div className="flex w-full items-center gap-3">
        <CallerAvatar initials={view.call.party.initials} ring="brand" />
        <PartyText
          name={partyLabel(view.call.party)}
          lines={[t("transferFailed.back", { time: formatClock(secondsSince(view.since, now)) })]}
        />
        <EndCallButton
          aria-label={t("active.hangUp")}
          onClick={() => dispatch({ type: "hangUp", now: Date.now() })}
        />
      </div>
      <Note tone="negative">{t("transferFailed.reason", { name: view.target.name })}</Note>
      <ActionRow>
        <ActionButton tone="quiet" onClick={() => dispatch({ type: "tryAnotherTarget" })}>
          {t("transferFailed.trySomeoneElse")}
        </ActionButton>
        <ActionButton tone="brand" onClick={() => dispatch({ type: "resumeCall" })}>
          {t("transferFailed.resume")}
        </ActionButton>
      </ActionRow>
    </CardShell>
  );
}
