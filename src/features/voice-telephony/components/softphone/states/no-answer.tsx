"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { OUTBOUND_TIMEOUT_SEC } from "../../../lib/machine";
import { partyLabel } from "../../../lib/party";
import { useDispatch } from "../../../lib/store";
import type { View } from "../../../lib/types";
import { ActionButton, ActionRow } from "../action-button";
import { CallerAvatar } from "../caller-avatar";
import { CardShell, Eyebrow, PartyText } from "../card-shell";
import { Note } from "../note";
import { CloseButton } from "../round-icon-button";

/** Figma "State=No answer" (665:3108). */
export function NoAnswerCard({ view }: { view: Extract<View, { kind: "noAnswer" }> }) {
  const t = useTranslations("Softphone");
  const dispatch = useDispatch();
  const { call } = view;

  return (
    <CardShell label={t("noAnswer.title")}>
      <Eyebrow dotClass="bg-text-subtle">{t("noAnswer.title")}</Eyebrow>
      <div className="flex w-full items-center gap-3">
        <CallerAvatar initials={call.party.initials} />
        <PartyText
          name={partyLabel(call.party)}
          lines={[t("noAnswer.rang", { sec: OUTBOUND_TIMEOUT_SEC })]}
        />
        <CloseButton aria-label={t("close")} onClick={() => dispatch({ type: "close" })} />
      </div>
      <Note tone="info">{t("noAnswer.hint")}</Note>
      <ActionRow>
        <ActionButton tone="quiet" asChild>
          <Link href="/chat" onClick={() => dispatch({ type: "close" })}>
            {t("sendWhatsapp")}
          </Link>
        </ActionButton>
        <ActionButton
          tone="accept"
          onClick={() => {
            dispatch({ type: "close" });
            dispatch({ type: "dial", call, now: Date.now() });
          }}
        >
          {t("noAnswer.callAgain")}
        </ActionButton>
      </ActionRow>
    </CardShell>
  );
}
