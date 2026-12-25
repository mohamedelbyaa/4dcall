"use client";

import { useTranslations } from "next-intl";
import { parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";
import { useState } from "react";
import { Call, People } from "@/components/icons";
import { DataTable, type Column } from "@/components/shared/data-table";
import { DialogError } from "@/components/shared/dialog-parts";
import { EmptyState } from "@/components/shared/empty-state";
import { NoAccess } from "@/components/shared/no-access";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PersonName } from "@/features/organization";
import { Link } from "@/i18n/navigation";
import { formatDuration, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useLive } from "../../hooks/use-live";
import {
  monitorModes,
  secondsSince,
  type LiveCall,
  type LiveData,
  type LoadedLive,
  type MonitorMode,
  type Waiting,
} from "../../lib/live";
import { useAgentsStore } from "../../lib/store";
import { leaveCall, monitorCall } from "../../services/live";
import { ChannelName } from "../agent-status";
import { CallPanel } from "./call-panel";

const action = "h-10 rounded-xl px-4";
const sentiment = { positive: "positive", neutral: "neutral", negative: "negative" } as const;
const views = ["active", "waiting"] as const;

/** 8.2 Live calls (Figma 628:46299). */
export function LiveCallsPage({ data }: { data: LiveData }) {
  const t = useTranslations("Live.noAccess");
  if (data.access === "none") return <NoAccess title={t("title")} body={t("body")} />;
  return <LiveCalls data={data} />;
}

function LiveCalls({ data }: { data: LoadedLive }) {
  const t = useTranslations("Live.calls");
  const live = useTranslations("Live");
  const common = useTranslations("Common");
  const { now, agents, queues } = useLive(data);
  const monitoring = useAgentsStore((s) => s.monitoring);
  const [query, setQuery] = useQueryStates({
    view: parseAsStringLiteral(views).withDefault("active"),
    call: parseAsString,
  });
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const agentOf = (id: string) => agents.find((a) => a.id === id);
  const queueOf = (id: string) => queues.find((q) => q.id === id)?.name ?? "—";
  const open =
    data.calls.find((c) => c.id === query.call) ??
    data.calls.find((c) => c.id === monitoring?.callId) ??
    data.calls[0];

  const join = async (call: LiveCall, mode: MonitorMode) => {
    const agent = agentOf(call.agentId);
    if (!agent) return;
    void setQuery({ call: call.id });
    setBusy(true);
    setFailed(false);
    try {
      await monitorCall(call, agent.person, mode);
    } catch {
      setFailed(true);
    }
    setBusy(false);
  };

  const text = "text-mini text-text-default";
  const callColumns: Column<LiveCall>[] = [
    {
      key: "agent",
      header: t("agent"),
      cell: (c) => (
        <button
          type="button"
          aria-pressed={open?.id === c.id}
          className="block text-start outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring/50"
          onClick={() => setQuery({ call: c.id })}
        >
          <PersonName name={agentOf(c.agentId)?.person.name ?? "—"} />
        </button>
      ),
    },
    {
      key: "customer",
      header: t("customer"),
      className: text,
      cell: (c) => <bdi>{c.customer}</bdi>,
    },
    {
      key: "queue",
      header: t("queue"),
      className: text,
      cell: (c) => <bdi>{queueOf(c.queueId)}</bdi>,
    },
    {
      key: "duration",
      header: t("duration"),
      className: `${text} text-end tabular-nums`,
      cell: (c) => formatDuration(secondsSince(c.startedAt, now)),
    },
    {
      key: "sentiment",
      header: t("sentiment"),
      cell: (c) => <Badge variant={sentiment[c.sentiment]}>{t(`sentiments.${c.sentiment}`)}</Badge>,
    },
    {
      key: "actions",
      header: <span className="sr-only">{t("actions")}</span>,
      cell: (c) => (
        <span className="relative z-10 flex justify-end gap-1">
          {monitorModes.map((mode) => {
            const on = monitoring?.callId === c.id && monitoring.mode === mode;
            return (
              <Button
                key={mode}
                variant="outline"
                size="sm"
                className={cn("h-7 rounded-full px-2.5 text-mini", on && "border-accent-text")}
                aria-pressed={on}
                aria-label={t("actionOn", {
                  action: t(`modes.${mode}`),
                  name: agentOf(c.agentId)?.person.name ?? "",
                })}
                disabled={busy}
                onClick={() => join(c, mode)}
              >
                {t(`modes.${mode}`)}
              </Button>
            );
          })}
        </span>
      ),
    },
  ];
  const waitingColumns: Column<Waiting>[] = [
    {
      key: "customer",
      header: t("customer"),
      className: "text-mini font-medium text-text-strong",
      cell: (w) => <bdi dir={w.customer.startsWith("+") ? "ltr" : undefined}>{w.customer}</bdi>,
    },
    {
      key: "channel",
      header: live("risk.channel"),
      className: text,
      cell: (w) => <ChannelName channel={w.channel} />,
    },
    {
      key: "queue",
      header: t("queue"),
      className: text,
      cell: (w) => (
        <Link href={`/organization/queues/${w.queueId}`} className="hover:underline">
          <bdi>{queueOf(w.queueId)}</bdi>
        </Link>
      ),
    },
    {
      key: "waited",
      header: t("waited"),
      className: `${text} text-end tabular-nums`,
      cell: (w) => formatDuration(secondsSince(w.since, now)),
    },
  ];
  const waiting = [...data.waiting].sort((a, b) => a.since.localeCompare(b.since));

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle", { calls: data.calls.length, waiting: waiting.length })}
        actions={
          <>
            <Button asChild variant="outline" className={action}>
              <Link href="/live">{live("wallboard.title")}</Link>
            </Button>
            {data.access === "manage" && (
              <Button asChild className={action}>
                <Link href="/organization/audit?area=live">{t("log")}</Link>
              </Button>
            )}
          </>
        }
      />
      <div role="group" aria-label={t("show")} className="flex gap-1">
        {views.map((view) => (
          <button
            key={view}
            type="button"
            aria-pressed={query.view === view}
            className={cn(
              "h-10 rounded-xl px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
              query.view === view
                ? "bg-surface text-text-strong"
                : "text-text-muted hover:text-text-strong",
            )}
            onClick={() => setQuery({ view })}
          >
            {t(`views.${view}`)}{" "}
            <span className="text-text-muted">
              {formatNumber(view === "active" ? data.calls.length : waiting.length)}
            </span>
          </button>
        ))}
      </div>
      {failed && <DialogError>{common("failed")}</DialogError>}
      {query.view === "waiting" ? (
        <SectionCard title={t("waitingTitle")} subtitle={t("waitingSubtitle")}>
          {waiting.length ? (
            <DataTable
              label={t("waitingTitle")}
              columns={waitingColumns}
              rows={waiting}
              rowKey={(w) => w.id}
            />
          ) : (
            <EmptyState
              icon={People}
              title={t("noWaiting")}
              description={t("noWaitingBody")}
              className="py-16"
            />
          )}
        </SectionCard>
      ) : (
        <div className="grid items-start gap-3 xl:grid-cols-[minmax(0,1fr)_340px]">
          <SectionCard tour="live-calls" title={t("activeTitle")} subtitle={t("activeSubtitle")}>
            {data.calls.length ? (
              <DataTable
                label={t("activeTitle")}
                columns={callColumns}
                rows={data.calls}
                rowKey={(c) => c.id}
              />
            ) : (
              <EmptyState
                icon={Call}
                title={t("noCalls")}
                description={t("noCallsBody")}
                className="py-16"
              />
            )}
          </SectionCard>
          {open && (
            <CallPanel
              call={open}
              agentName={agentOf(open.agentId)?.person.name ?? "—"}
              queueName={queueOf(open.queueId)}
              seconds={secondsSince(open.startedAt, now)}
              mode={monitoring?.callId === open.id ? monitoring.mode : null}
              busy={busy}
              onMode={(mode) => join(open, mode)}
              onLeave={leaveCall}
            />
          )}
        </div>
      )}
    </div>
  );
}
