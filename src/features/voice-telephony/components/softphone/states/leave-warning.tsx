"use client";

import { useTranslations } from "next-intl";
import { Warning2 } from "@/components/icons";
import { partyLabel } from "../../../lib/party";
import { useDispatch } from "../../../lib/store";
import type { Party } from "../../../lib/types";
import { ActionButton, ActionRow } from "../action-button";
import { StateIcon } from "../caller-avatar";
import { CardShell, PartyText } from "../card-shell";
import { Note } from "../note";

/** Figma "State=Leave during call" (665:3277). */
export function LeaveWarningCard({ party }: { party: Party }) {
  const t = useTranslations("Softphone");
  const dispatch = useDispatch();
  return (
    <CardShell label={t("leave.title")} className="animate-in fade-in slide-in-from-bottom-2">
      <div className="flex w-full items-center gap-3">
        <StateIcon tone="hold">
          <Warning2 className="size-5" />
        </StateIcon>
        <PartyText
          name={t("leave.title")}
          lines={[t("leave.onCall", { name: partyLabel(party) })]}
        />
      </div>
      <Note tone="hold">{t("leave.hint")}</Note>
      <ActionRow>
        <ActionButton tone="end" onClick={() => dispatch({ type: "leaveAndEnd", now: Date.now() })}>
          {t("leave.leave")}
        </ActionButton>
        <ActionButton tone="quiet" autoFocus onClick={() => dispatch({ type: "stayOnCall" })}>
          {t("leave.stay")}
        </ActionButton>
      </ActionRow>
    </CardShell>
  );
}
