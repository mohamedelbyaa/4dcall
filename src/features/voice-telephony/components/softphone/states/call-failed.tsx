"use client";

import { useTranslations } from "next-intl";
import { Warning2 } from "@/components/icons";
import { Link } from "@/i18n/navigation";
import { useDispatch } from "../../../lib/store";
import type { View } from "../../../lib/types";
import { ActionButton, ActionRow } from "../action-button";
import { StateIcon } from "../caller-avatar";
import { CardShell, PartyText } from "../card-shell";
import { Note } from "../note";

/** Figma "State=Call failed" (665:3174). */
export function CallFailedCard({ view }: { view: Extract<View, { kind: "failed" }> }) {
  const t = useTranslations("Softphone");
  const dispatch = useDispatch();

  return (
    <CardShell label={t("failed.title")}>
      <div className="flex w-full items-center gap-3">
        <StateIcon tone="negative">
          <Warning2 className="size-5" />
        </StateIcon>
        <PartyText name={t("failed.title")} lines={[t("failed.reason", { code: view.code })]} />
      </div>
      <Note tone="negative">{t("failed.hint")}</Note>
      <ActionRow>
        <ActionButton tone="quiet" asChild>
          <Link href="/chat" onClick={() => dispatch({ type: "close" })}>
            {t("sendWhatsapp")}
          </Link>
        </ActionButton>
        <ActionButton
          tone="brand"
          onClick={() => {
            dispatch({ type: "close" });
            dispatch({ type: "dial", call: view.call, now: Date.now() });
          }}
        >
          {t("failed.tryAgain")}
        </ActionButton>
      </ActionRow>
    </CardShell>
  );
}
