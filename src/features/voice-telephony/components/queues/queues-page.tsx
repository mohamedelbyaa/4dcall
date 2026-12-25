"use client";

import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { Activity, Add, Chart2, Headphone, Profile2User, Warning2 } from "@/components/icons";
import type { Column } from "@/components/shared/data-table";
import { NoAccess } from "@/components/shared/no-access";
import { bulkButton, ListCard } from "@/components/shared/list-card";
import { PageHeader } from "@/components/shared/page-header";
import { SoonButton } from "@/components/shared/soon-button";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useListLabels } from "@/hooks/use-list-labels";
import { Link } from "@/i18n/navigation";
import { formatDuration, formatNumber, formatPercent } from "@/lib/format";
import { useQueueList, useQueues } from "../../hooks/use-queue-list";
import {
  queueChannels,
  queueStats,
  queueStatuses,
  queueStatusOf,
  strategies,
  type QueuesData,
  type Queue,
  type QueueStatus,
} from "../../lib/queues";
import { Notice } from "../notice";
import { AddQueueDialog } from "./add-queue-dialog";
import { QueueDialogs, type QueueDialogKind } from "./queue-dialogs";
import { useDestinationName } from "./use-destination-name";

export const queueBadge = {
  healthy: "positive",
  fewAgents: "warning",
  understaffed: "negative",
  paused: "neutral",
} as const satisfies Record<QueueStatus, string>;

const action = "h-10 rounded-xl px-4";

/** 11.9 Queues, a tab of Organization (Figma 627:52463). `tabs` = the Organization tabs. */
export function QueuesPage({ data, tabs }: { data: QueuesData; tabs: ReactNode }) {
  const t = useTranslations("Queues");
  if (data.access === "none")
    return <NoAccess title={t("noAccess.title")} body={t("noAccess.body")} />;
  return <Queues data={data} tabs={tabs} />;
}

function Queues({
  data,
  tabs,
}: {
  data: Exclude<QueuesData, { access: "none" }>;
  tabs: ReactNode;
}) {
  const t = useTranslations("Queues");
  const common = useTranslations("Common");
  const listLabels = useListLabels();
  const { query, queues, found, setFilters, clearFilters, setPage } = useQueueList(data.queues);
  const names = useQueues(data.names);
  const destination = useDestinationName(names);
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [dialog, setDialog] = useState<QueueDialogKind | "add" | null>(null);

  const canManage = data.access === "manage";
  const stats = queueStats(queues);
  const selected = queues.filter((q) => picked.has(q.id));
  const allPaused = selected.length > 0 && selected.every((q) => q.paused);
  const bulk = (kind: QueueDialogKind) => ({ ...bulkButton, onClick: () => setDialog(kind) });

  const text = "text-mini text-text-default";
  const number = `${text} tabular-nums`;
  const columns: Column<Queue>[] = [
    {
      key: "name",
      header: t("columns.name"),
      cell: (q) => (
        // The link covers the whole row.
        <Link
          href={`/organization/queues/${q.id}`}
          className="text-mini font-medium text-text-strong outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"
        >
          <bdi>{q.name}</bdi>
        </Link>
      ),
    },
    {
      key: "agents",
      header: t("columns.agents"),
      className: number,
      cell: (q) => formatNumber(q.members.length),
    },
    {
      key: "team",
      header: t("columns.team"),
      className: text,
      cell: (q) => <bdi>{q.team}</bdi>,
    },
    {
      key: "channels",
      header: t("columns.channels"),
      className: text,
      cell: (q) => q.channels.map((c) => t(`channels.${c}`)).join(t("separator")),
    },
    {
      key: "routing",
      header: t("columns.routing"),
      className: text,
      cell: (q) => (
        <>
          {t(`strategies.${q.rules.strategy}`)}{" "}
          <span className="text-text-muted">
            {t.rich("overflowTo", {
              name: destination(q.rules.overflow),
              bdi: (chunks) => <bdi>{chunks}</bdi>,
            })}
          </span>
        </>
      ),
    },
    {
      key: "status",
      header: t("columns.status"),
      cell: (q) => (
        <Badge variant={queueBadge[queueStatusOf(q)]}>{t(`statuses.${queueStatusOf(q)}`)}</Badge>
      ),
    },
    {
      key: "waiting",
      header: t("columns.waiting"),
      className: number,
      cell: (q) => formatNumber(q.live.waiting),
    },
    {
      key: "serviceLevel",
      header: t("columns.serviceLevel"),
      className: number,
      cell: (q) => (q.live.serviceLevel === null ? "—" : formatPercent(q.live.serviceLevel)),
    },
    {
      key: "longestWait",
      header: t("columns.longestWait"),
      className: number,
      cell: (q) => (q.live.longestWait ? formatDuration(q.live.longestWait) : "—"),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle", { count: stats.total, agents: stats.agents })}
        actions={
          canManage && (
            <>
              <SoonButton variant="outline" className={action} soonLabel={common("soon")}>
                {t("routingRules")}
              </SoonButton>
              <Button data-tour="add-queue" className={action} onClick={() => setDialog("add")}>
                <Add />
                {t("add.open")}
              </Button>
            </>
          )
        }
      />
      {tabs}
      {!canManage && <Notice label={t("membersOnly.label")}>{t("membersOnly.body")}</Notice>}
      <ul className="grid grid-cols-2 gap-3 xl:grid-cols-5" aria-label={t("stats.label")}>
        <StatCard
          label={t("stats.total")}
          value={formatNumber(stats.total)}
          note={t("stats.totalNote", { count: stats.teams })}
          tone="neutral"
          icon={Headphone}
        />
        <StatCard
          label={t("stats.agents")}
          value={formatNumber(stats.agents)}
          note={t("stats.agentsNote", { count: data.agents.length })}
          tone="neutral"
          icon={Profile2User}
        />
        <StatCard
          label={t("stats.waiting")}
          value={formatNumber(stats.waiting)}
          note={
            stats.longestWait
              ? t("stats.longestWait", { time: formatDuration(stats.longestWait) })
              : t("stats.noWait")
          }
          tone="neutral"
          icon={Activity}
        />
        <StatCard
          label={t("stats.serviceLevel")}
          value={formatPercent(data.serviceLevel)}
          note={t("stats.serviceLevelNote")}
          tone="positive"
          icon={Chart2}
        />
        <StatCard
          label={t("stats.short")}
          value={formatNumber(stats.short.length)}
          note={
            stats.short.length
              ? stats.short.map((q) => q.name).join(t("separator"))
              : t("stats.shortNone")
          }
          tone={stats.short.length ? "negative" : "positive"}
          icon={Warning2}
        />
      </ul>
      <ListCard
        labels={listLabels}
        title={t("list.title")}
        subtitle={t("list.subtitle", { count: found.length })}
        search={{ label: t("list.search"), value: query.q, onChange: (q) => setFilters({ q }) }}
        selects={[
          {
            key: "team",
            label: t("columns.team"),
            allLabel: t("list.allTeams"),
            value: query.team,
            options: data.teams.map((v) => ({ value: v, label: v })),
            onChange: (team) => setFilters({ team }),
          },
          {
            key: "channel",
            label: t("columns.channels"),
            allLabel: t("list.allChannels"),
            value: query.channel,
            options: queueChannels.map((v) => ({ value: v, label: t(`channels.${v}`) })),
            onChange: (v) => setFilters({ channel: queueChannels.find((x) => x === v) ?? null }),
          },
          {
            key: "status",
            label: t("columns.status"),
            allLabel: t("list.allStatuses"),
            value: query.status,
            options: queueStatuses.map((v) => ({ value: v, label: t(`statuses.${v}`) })),
            onChange: (v) => setFilters({ status: queueStatuses.find((x) => x === v) ?? null }),
          },
          {
            key: "strategy",
            label: t("rules.strategy"),
            allLabel: t("list.allStrategies"),
            value: query.strategy,
            options: strategies.map((v) => ({ value: v, label: t(`strategies.${v}`) })),
            onChange: (v) => setFilters({ strategy: strategies.find((x) => x === v) ?? null }),
          },
        ]}
        columns={columns}
        total={queues.length}
        found={found}
        page={query.page}
        onPageChange={setPage}
        onClearFilters={clearFilters}
        empty={{ icon: Headphone, title: t("list.emptyTitle"), body: t("list.emptyBody") }}
        selection={{
          selected: new Set(selected.map((q) => q.id)),
          onChange: setPicked,
          rowLabel: (q) => common("list.selectRow", { name: q.name }),
          actions: (
            <>
              <Button {...bulk("agents")}>{t("agents.open")}</Button>
              {canManage && (
                <>
                  <Button {...bulk("strategy")}>{t("strategy.open")}</Button>
                  <Button {...bulk("overflow")}>{t("overflow.open")}</Button>
                  <SoonButton {...bulkButton} soonLabel={common("soon")}>
                    {t("hours")}
                  </SoonButton>
                  <Button
                    {...bulk(allPaused ? "resume" : "pause")}
                    variant={allPaused ? "outline" : "destructive"}
                  >
                    {t(allPaused ? "resume.open" : "pause.open")}
                  </Button>
                </>
              )}
            </>
          ),
        }}
      />
      {dialog === "add" && (
        <AddQueueDialog teams={data.teams} queues={names} onClose={() => setDialog(null)} />
      )}
      {dialog && dialog !== "add" && (
        <QueueDialogs
          kind={dialog}
          selected={selected}
          queues={names}
          agents={data.agents}
          onClose={() => setDialog(null)}
          onDone={() => {
            setDialog(null);
            setPicked(new Set());
          }}
        />
      )}
    </div>
  );
}
