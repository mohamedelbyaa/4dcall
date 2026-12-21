"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { VoiceSquare } from "@/components/icons";
import { formatPhone } from "@/lib/phone";
import { callerLines, outboundCall } from "../../../data/mock-data";
import { formatDuration } from "../../../lib/format";
import { useDispatch } from "../../../lib/store";
import type { View } from "../../../lib/types";
import { ActionButton, ActionRow } from "../action-button";
import { StateIcon } from "../caller-avatar";
import { CardShell, PartyText } from "../card-shell";
import { Note } from "../note";

/** Figma "State=Missed and voicemail" (665:3157). The full card with player lives in the Chat center thread. */
export function VoicemailCard({ view }: { view: Extract<View, { kind: "voicemail" }> }) {
  const t = useTranslations("Softphone");
  const dispatch = useDispatch();
  const [playing, setPlaying] = useState(false);
  const vm = view.voicemail;

  return (
    <CardShell label={t("voicemail.title", { time: formatDuration(vm.durationSec) })}>
      <div className="flex w-full items-center gap-3">
        <StateIcon tone="negative">
          <VoiceSquare className="size-5" />
        </StateIcon>
        <PartyText
          name={t("voicemail.title", { time: formatDuration(vm.durationSec) })}
          lines={[
            <>
              <bdi>{vm.party.name ?? formatPhone(vm.party.phone)}</bdi> · {vm.queue} ·{" "}
              <bdi>{vm.at}</bdi>
            </>,
          ]}
        />
      </div>
      <Note tone="muted">{t("voicemail.transcript", { text: vm.transcript })}</Note>
      <ActionRow>
        <ActionButton tone="quiet" aria-pressed={playing} onClick={() => setPlaying((p) => !p)}>
          {playing ? t("voicemail.pause") : t("voicemail.play")}
        </ActionButton>
        <ActionButton
          tone="accept"
          onClick={() => {
            dispatch({ type: "close" });
            dispatch({
              type: "dial",
              call: outboundCall(vm.party, callerLines[0].id),
              now: Date.now(),
            });
          }}
        >
          {t("voicemail.callBack")}
        </ActionButton>
      </ActionRow>
    </CardShell>
  );
}
