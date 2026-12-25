"use client";

import { useTranslations } from "next-intl";
import { EmptyLine } from "@/components/shared/empty-state";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";
import { monitorModes, type LiveCall, type MonitorMode } from "../../lib/live";

/** The picked call: how to step in, and what is being said. */
export function CallPanel({
  call,
  agentName,
  queueName,
  seconds,
  mode,
  busy,
  onMode,
  onLeave,
}: {
  call: LiveCall;
  agentName: string;
  queueName: string;
  seconds: number;
  /** Null = not in this call. */
  mode: MonitorMode | null;
  busy: boolean;
  onMode: (mode: MonitorMode) => void;
  onLeave: () => void;
}) {
  const t = useTranslations("Live.calls");
  const firstName = agentName.split(" ")[0];
  return (
    <SectionCard
      title={t("between", { agent: firstName, customer: call.customer })}
      subtitle={t(call.recording ? "facts" : "factsNoRecording", {
        queue: queueName,
        time: formatDuration(seconds),
      })}
    >
      <div role="group" aria-label={t("actions")} className="grid grid-cols-3 gap-2">
        {monitorModes.map((m) => (
          <Button
            key={m}
            variant={mode === m ? "default" : "outline"}
            className="h-10 rounded-xl px-2"
            aria-pressed={mode === m}
            disabled={busy}
            onClick={() => mode !== m && onMode(m)}
          >
            {t(`modes.${m}`)}
          </Button>
        ))}
      </div>
      {mode && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-warning-line bg-warning-bg px-3 py-2 text-mini text-warning"
        >
          {t(`inCall.${mode}`)}
          <Button variant="outline" size="sm" className="rounded-full" onClick={onLeave}>
            {t("leave")}
          </Button>
        </div>
      )}
      <div className="flex flex-col gap-1">
        <h3 className="text-mini text-text-muted">{t("transcript")}</h3>
        {call.transcript.length ? (
          <ol className="flex flex-col divide-y divide-line">
            {call.transcript.map((line) => (
              <li key={line.at} className="flex flex-col gap-0.5 py-2.5 text-mini">
                <p>
                  <bdi
                    className={cn(
                      "font-medium",
                      line.by === "agent" ? "text-accent-text" : "text-text-strong",
                    )}
                  >
                    {line.by === "agent" ? firstName : t("customer")}
                  </bdi>{" "}
                  <span className="text-text-muted tabular-nums">{formatDuration(line.at)}</span>
                </p>
                <p dir="auto" className="text-start text-text-default">
                  {line.text}
                </p>
              </li>
            ))}
          </ol>
        ) : (
          <EmptyLine>{t("noTranscript")}</EmptyLine>
        )}
      </div>
      <p className="rounded-2xl bg-surface-muted p-3 text-micro leading-relaxed text-text-muted">
        {t("help")}
      </p>
    </SectionCard>
  );
}
