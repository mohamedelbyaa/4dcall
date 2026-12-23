"use client";

import { useTranslations } from "next-intl";
import type { ComponentProps } from "react";
import { Link } from "@/i18n/navigation";
import { useDispatch } from "../../lib/store";
import type { CallInfo } from "../../lib/types";
import { ActionButton, ActionRow } from "./action-button";

/** Footer of a call that did not go through: Send WhatsApp, or dial the same party again. */
export function RetryActions({
  call,
  label,
  tone,
}: {
  call: CallInfo;
  label: string;
  tone: ComponentProps<typeof ActionButton>["tone"];
}) {
  const t = useTranslations("Softphone");
  const dispatch = useDispatch();
  return (
    <ActionRow>
      <ActionButton tone="quiet" asChild>
        <Link href="/chat" onClick={() => dispatch({ type: "close" })}>
          {t("sendWhatsapp")}
        </Link>
      </ActionButton>
      <ActionButton
        tone={tone}
        onClick={() => {
          dispatch({ type: "close" });
          dispatch({ type: "dial", call, now: Date.now() });
        }}
      >
        {label}
      </ActionButton>
    </ActionRow>
  );
}
