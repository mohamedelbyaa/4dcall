"use client";

import { useTranslations } from "next-intl";
import { formatPhone } from "@/lib/phone";
import { formatDuration } from "@/lib/format";
import { callerLines } from "../../../data/mock-data";
import { OUTBOUND_TIMEOUT_SEC } from "../../../lib/machine";
import { secondsSince } from "../../../lib/format";
import { partyLabel } from "../../../lib/party";
import { useDispatch } from "../../../lib/store";
import type { View } from "../../../lib/types";
import { useNow } from "../../../hooks/use-now";
import { CallerAvatar } from "../caller-avatar";
import { CardShell, Eyebrow, FooterLine, PartyText, ProgressLine } from "../card-shell";
import { EndCallButton } from "../round-icon-button";

/** Figma "State=Calling" (663:3437). */
export function CallingCard({ view }: { view: Extract<View, { kind: "calling" }> }) {
  const t = useTranslations("Softphone");
  const dispatch = useDispatch();
  const now = useNow();
  const { call } = view;
  const line = callerLines.find((l) => l.id === call.lineId);
  const ringing = secondsSince(view.since, now);

  return (
    <CardShell label={t("calling.label", { name: partyLabel(call.party) })}>
      <Eyebrow dotClass="bg-call-info">{t("calling.title")}</Eyebrow>
      <div className="flex w-full items-center gap-3">
        <CallerAvatar initials={call.party.initials} />
        <PartyText
          name={partyLabel(call.party)}
          lines={[
            <bdi key="p">{formatPhone(call.party.phone)}</bdi>,
            line && (
              <>
                {t("calling.from", { line: line.label })} · <bdi>{formatPhone(line.phone)}</bdi>
              </>
            ),
          ]}
        />
        <EndCallButton
          aria-label={t("calling.cancel")}
          onClick={() => dispatch({ type: "hangUp", now: Date.now() })}
        />
      </div>
      <ProgressLine value={ringing / OUTBOUND_TIMEOUT_SEC} barClass="bg-call-info" />
      <FooterLine>{t("calling.ringing", { time: formatDuration(ringing) })}</FooterLine>
    </CardShell>
  );
}
