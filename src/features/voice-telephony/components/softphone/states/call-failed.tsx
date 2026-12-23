"use client";

import { useTranslations } from "next-intl";
import { Warning2 } from "@/components/icons";
import type { View } from "../../../lib/types";
import { StateIcon } from "../caller-avatar";
import { CardShell, PartyText } from "../card-shell";
import { Note } from "../note";
import { RetryActions } from "../retry-actions";

/** Figma "State=Call failed" (665:3174). */
export function CallFailedCard({ view }: { view: Extract<View, { kind: "failed" }> }) {
  const t = useTranslations("Softphone");

  return (
    <CardShell label={t("failed.title")}>
      <div className="flex w-full items-center gap-3">
        <StateIcon tone="negative">
          <Warning2 className="size-5" />
        </StateIcon>
        <PartyText name={t("failed.title")} lines={[t("failed.reason", { code: view.code })]} />
      </div>
      <Note tone="negative">{t("failed.hint")}</Note>
      <RetryActions call={view.call} tone="brand" label={t("failed.tryAgain")} />
    </CardShell>
  );
}
