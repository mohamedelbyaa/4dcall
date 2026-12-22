"use client";

import { useTranslations } from "next-intl";
import { formatDuration } from "@/lib/format";
import { secondsSince } from "../../../lib/format";
import { partyLabel } from "../../../lib/party";
import { useDispatch } from "../../../lib/store";
import type { View } from "../../../lib/types";
import { useNow } from "../../../hooks/use-now";
import { ActionButton, ActionRow } from "../action-button";
import { CallerAvatar, RowAvatar } from "../caller-avatar";
import { CardShell, PartyText } from "../card-shell";

/** Figma "State=Consulting" (663:3394): warm transfer, agent talks to the target first. */
export function ConsultingCard({ view }: { view: Extract<View, { kind: "consulting" }> }) {
  const t = useTranslations("Softphone");
  const dispatch = useDispatch();
  const now = useNow();

  return (
    <CardShell label={t("consulting.label", { name: view.target.name })}>
      <div className="flex w-full items-center gap-3">
        <CallerAvatar initials={view.target.initials} ring="accept" />
        <PartyText
          name={view.target.name}
          lines={[
            t("consulting.talking", { time: formatDuration(secondsSince(view.consultSince, now)) }),
          ]}
        />
      </div>
      <div className="flex w-full items-center gap-2.5 rounded-[10px] bg-call-hold/15 p-2.5">
        <RowAvatar initials={view.call.party.initials} className="size-7 bg-line" />
        <p className="truncate text-xs text-text-muted">
          {t("consulting.onHold", {
            name: partyLabel(view.call.party),
            time: formatDuration(secondsSince(view.holdSince, now)),
          })}
        </p>
      </div>
      <ActionRow>
        <ActionButton tone="quiet" onClick={() => dispatch({ type: "cancelConsult" })}>
          {t("cancel")}
        </ActionButton>
        <ActionButton
          tone="accept"
          onClick={() => dispatch({ type: "completeTransfer", now: Date.now() })}
        >
          {t("consulting.complete")}
        </ActionButton>
      </ActionRow>
    </CardShell>
  );
}
