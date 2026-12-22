"use client";

import { useTranslations } from "next-intl";
import {
  ArrowSwapHorizontal,
  DocumentText,
  Grid2,
  Microphone2,
  MicrophoneSlash1,
  More,
  Pause,
  Play,
} from "@/components/icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "@/i18n/navigation";
import { formatDuration } from "@/lib/format";
import { HOLD_WARNING_SEC } from "../../../lib/machine";
import { formatClock, secondsSince } from "../../../lib/format";
import { partyLabel } from "../../../lib/party";
import { useDispatch } from "../../../lib/store";
import type { View } from "../../../lib/types";
import { useNow } from "../../../hooks/use-now";
import { ActionButton } from "../action-button";
import { CallerAvatar } from "../caller-avatar";
import { CardShell, FooterLine, PartyText } from "../card-shell";
import { KeypadGrid } from "../keypad-grid";
import { Note } from "../note";
import { RoundControl } from "../round-control";
import { EndCallButton } from "../round-icon-button";
import { TransferPanel } from "./transfer-panel";

type ActiveView = Extract<View, { kind: "active" }>;

/** Figma "State=Active" (663:3161) and "State=On hold" (663:3231), plus the in-call keypad and transfer panel. */
export function ActiveCard({ view }: { view: ActiveView }) {
  const t = useTranslations("Softphone");
  const dispatch = useDispatch();
  const now = useNow();

  if (view.panel === "transfer") return <TransferPanel view={view} now={now} />;

  const { call } = view;
  const talk = secondsSince(view.since, now);
  const onHold = view.holdSince !== null;
  const held = onHold ? secondsSince(view.holdSince!, now) : 0;

  return (
    <CardShell label={t("active.label", { name: partyLabel(call.party) })}>
      <div className="flex w-full items-center gap-3">
        <CallerAvatar initials={call.party.initials} ring={onHold ? "hold" : "brand"} />
        <PartyText
          name={partyLabel(call.party)}
          lines={
            onHold
              ? [
                  <span key="h" className="flex items-center gap-1.5 font-medium text-call-hold">
                    <span className="size-1.5 rounded-full bg-call-hold" />
                    {t("active.onHold", { time: formatDuration(held) })}
                  </span>,
                  [
                    t("active.call", { time: formatClock(talk) }),
                    call.queue && t("queueVoice", { queue: call.queue }),
                  ]
                    .filter(Boolean)
                    .join(" · "),
                ]
              : [
                  <span key="t" className="flex items-center gap-1.5">
                    <span className="font-medium text-text-strong tabular-nums">
                      {formatClock(talk)}
                    </span>
                    {call.recording && (
                      <>
                        <span className="size-1.5 rounded-full bg-call-end" />
                        <span className="text-micro text-call-live">{t("active.recording")}</span>
                      </>
                    )}
                  </span>,
                  call.queue ? t("queueVoice", { queue: call.queue }) : t("active.outbound"),
                ]
          }
        />
        <EndCallButton
          aria-label={t("active.hangUp")}
          onClick={() => dispatch({ type: "hangUp", now: Date.now() })}
        />
      </div>

      {view.panel === "keypad" ? <InCallKeypad view={view} /> : <Controls view={view} />}

      {onHold ? (
        <Note
          tone="hold"
          className={held >= HOLD_WARNING_SEC ? "border-call-hold bg-call-hold/20" : undefined}
        >
          {t("active.holdHint")}
        </Note>
      ) : (
        <FooterLine
          link={
            <Link href="/chat" className="shrink-0 font-medium text-call-link hover:underline">
              {t("active.openThread")}
            </Link>
          }
        >
          {call.transcriptLanguage && t("active.transcript", { language: call.transcriptLanguage })}
        </FooterLine>
      )}
    </CardShell>
  );
}

function Controls({ view }: { view: ActiveView }) {
  const t = useTranslations("Softphone");
  const dispatch = useDispatch();
  const onHold = view.holdSince !== null;

  return (
    <div className="flex w-full items-start justify-between">
      <RoundControl
        icon={view.muted ? MicrophoneSlash1 : Microphone2}
        label={view.muted ? t("active.unmute") : t("active.mute")}
        active={view.muted}
        pressed={view.muted}
        onClick={() => dispatch({ type: "toggleMute" })}
      />
      <RoundControl
        icon={onHold ? Play : Pause}
        label={onHold ? t("active.resume") : t("active.hold")}
        active={onHold}
        tone="hold"
        pressed={onHold}
        onClick={() => dispatch({ type: "toggleHold", now: Date.now() })}
      />
      <RoundControl
        icon={Grid2}
        label={t("active.keypad")}
        onClick={() => dispatch({ type: "setPanel", panel: "keypad", now: Date.now() })}
      />
      <RoundControl
        icon={ArrowSwapHorizontal}
        label={t("active.transfer")}
        onClick={() => dispatch({ type: "setPanel", panel: "transfer", now: Date.now() })}
      />
      <Link
        href="/chat"
        className="group flex w-[52px] flex-col items-center gap-[5px] rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <span className="flex size-[38px] items-center justify-center rounded-full bg-page text-text-strong transition-colors group-hover:bg-surface-muted">
          <DocumentText className="size-4" />
        </span>
        <span className="text-micro font-medium text-text-muted">{t("active.notes")}</span>
      </Link>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <RoundControl icon={More} label={t("active.more")} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" side="top">
          <DropdownMenuItem onSelect={() => dispatch({ type: "openAudio" })}>
            {t("audio.title")}
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/chat">{t("active.openThreadPlain")}</Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function InCallKeypad({ view }: { view: ActiveView }) {
  const t = useTranslations("Softphone");
  const dispatch = useDispatch();
  return (
    <div className="flex w-full flex-col gap-3">
      <p
        dir="ltr"
        aria-live="polite"
        className="min-h-7 truncate text-center font-heading text-h6 font-medium tracking-[0.2em] text-text-strong"
      >
        {view.dtmf || (
          <span className="text-body-xs tracking-normal text-text-subtle">
            {t("active.dtmfHint")}
          </span>
        )}
      </p>
      <KeypadGrid onPress={(key) => dispatch({ type: "dtmf", digit: key })} />
      <ActionButton
        tone="quiet"
        onClick={() => dispatch({ type: "setPanel", panel: "controls", now: Date.now() })}
      >
        {t("active.hideKeypad")}
      </ActionButton>
    </div>
  );
}
