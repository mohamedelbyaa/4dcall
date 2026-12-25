"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { incomingCall, voicemail } from "../../data/mock-data";
import { useSoftphone } from "../../lib/store";
import type { AgentStatus } from "../../lib/types";

const STATUSES: AgentStatus[] = ["available", "busy", "away", "break", "offline"];

/**
 * Demo controls for the mock call engine: start an incoming call, choose what the
 * next outbound call does, set the agent status. Development only; removed when the
 * real provider is connected (D-007).
 */
export function DemoMenu({ children }: { children?: ReactNode }) {
  const t = useTranslations("Softphone.demo");
  const ts = useTranslations("Softphone.status");
  const dispatch = useSoftphone((s) => s.dispatch);
  const status = useSoftphone((s) => s.status);
  const plan = useSoftphone((s) => s.plan);
  const setPlan = useSoftphone((s) => s.setPlan);
  const now = () => Date.now();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="h-8 rounded-full border border-dashed border-line-strong bg-surface px-3 text-micro font-medium text-text-muted outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-ring/50">
        {t("button")}
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="end" className="w-64">
        <DropdownMenuLabel>{t("events")}</DropdownMenuLabel>
        <DropdownMenuItem
          onSelect={() =>
            dispatch({
              type: "incoming",
              call: { ...incomingCall, id: `call-${now()}` },
              now: now(),
            })
          }
        >
          {t("incoming")}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => dispatch({ type: "voicemail", voicemail })}>
          {t("voicemail")}
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => dispatch({ type: "connectionLost", of: 5, now: now(), retryInSec: 4 })}
        >
          {t("connectionLost")}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => dispatch({ type: "leaveAttempt" })}>
          {t("leave")}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => dispatch({ type: "openAudio" })}>
          {t("audio")}
        </DropdownMenuItem>
        {children}
        <DropdownMenuSeparator />
        <DropdownMenuLabel>{t("nextOutbound")}</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={plan.outbound}
          onValueChange={(v) => setPlan({ outbound: v as typeof plan.outbound })}
        >
          <DropdownMenuRadioItem value="answer">{t("answer")}</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="noAnswer">{t("noAnswer")}</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="failed">{t("failed")}</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>{t("warmTransfer")}</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={plan.consult}
          onValueChange={(v) => setPlan({ consult: v as typeof plan.consult })}
        >
          <DropdownMenuRadioItem value="answer">{t("targetAnswers")}</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="noAnswer">{t("targetNoAnswer")}</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>{t("status")}</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={status}
          onValueChange={(v) => dispatch({ type: "setStatus", status: v as AgentStatus })}
        >
          {STATUSES.map((s) => (
            <DropdownMenuRadioItem key={s} value={s}>
              {ts(s)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
