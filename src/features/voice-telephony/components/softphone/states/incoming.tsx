"use client";

import { useTranslations } from "next-intl";
import { Call } from "@/components/icons";
import { formatPhone } from "@/lib/phone";
import { formatDuration } from "@/lib/format";
import { RING_TIMEOUT_SEC } from "../../../lib/machine";
import { secondsSince } from "../../../lib/format";
import { partyLabel } from "../../../lib/party";
import { useDispatch } from "../../../lib/store";
import type { View } from "../../../lib/types";
import { useNow } from "../../../hooks/use-now";
import { CallerAvatar } from "../caller-avatar";
import { CardShell, FooterLine, PartyText, ProgressLine } from "../card-shell";
import { EndCallButton, RoundIconButton } from "../round-icon-button";

/** Figma "State=Incoming" (663:3136). */
export function IncomingCard({ view }: { view: Extract<View, { kind: "incoming" }> }) {
  const t = useTranslations("Softphone");
  const dispatch = useDispatch();
  const now = useNow();
  const { call } = view;
  const ringing = secondsSince(view.since, now);

  return (
    <CardShell label={t("incoming.label", { name: partyLabel(call.party) })}>
      <div className="flex w-full items-center gap-3">
        <CallerAvatar
          initials={call.party.initials}
          ring="accept"
          badge={call.party.vip ? t("vip") : undefined}
        />
        <PartyText
          name={partyLabel(call.party)}
          lines={[
            <>
              <bdi>{formatPhone(call.party.phone)}</bdi>
              {call.queue && ` · ${t("queueVoice", { queue: call.queue })}`}
            </>,
            [
              call.waitedSec !== undefined &&
                t("incoming.waited", { time: formatDuration(call.waitedSec) }),
              call.lastActivity && t("incoming.last", { what: call.lastActivity }),
            ]
              .filter(Boolean)
              .join(" · "),
          ]}
        />
        <div className="flex items-center gap-2.5">
          <EndCallButton
            aria-label={t("incoming.decline")}
            onClick={() => dispatch({ type: "decline" })}
          />
          <RoundIconButton
            tone="accept"
            icon={Call}
            aria-label={t("incoming.answer")}
            onClick={() => dispatch({ type: "accept", now: Date.now() })}
            autoFocus
          />
        </div>
      </div>
      <ProgressLine value={ringing / RING_TIMEOUT_SEC} barClass="bg-call-accept" />
      <FooterLine
        link={
          call.ticketId && (
            <span className="shrink-0 font-medium text-call-link">
              {t("incoming.openTicket", { id: call.ticketId })}
            </span>
          )
        }
      >
        {t("incoming.ringing", { time: formatDuration(ringing) })}
      </FooterLine>
    </CardShell>
  );
}
