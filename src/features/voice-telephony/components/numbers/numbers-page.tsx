"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import {
  Activity,
  Add,
  ArrowSwapHorizontal,
  Call,
  CallIncoming,
  Warning2,
} from "@/components/icons";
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
import { formatDate, formatNumber } from "@/lib/format";
import { formatPhone } from "@/lib/phone";
import { useNumberFlows, useNumberList } from "../../hooks/use-number-list";
import {
  cities,
  numberStats,
  numberStatuses,
  numberTypes,
  statusOf,
  type NumbersData,
  type NumberStatus,
  type PhoneNumber,
} from "../../lib/numbers";
import { Notice } from "../notice";
import { AddNumberDialog } from "./add-number-dialog";
import { NumberDialogs, type NumberDialog } from "./number-dialogs";
import { useTypeLabel } from "./use-number-labels";

const badge = {
  live: "positive",
  paused: "neutral",
  noFlow: "negative",
  porting: "warning",
} as const satisfies Record<NumberStatus, string>;

const action = "h-10 rounded-xl px-4";

/** 11.2 Phone numbers (Figma 627:48364). */
export function NumbersPage({ data }: { data: NumbersData }) {
  const t = useTranslations("Numbers");
  if (data.access === "none")
    return <NoAccess title={t("noAccess.title")} body={t("noAccess.body")} />;
  return <Numbers data={data} />;
}

function Numbers({ data }: { data: Exclude<NumbersData, { access: "none" }> }) {
  const t = useTranslations("Numbers");
  const common = useTranslations("Common");
  const listLabels = useListLabels();
  const locale = useLocale();
  const typeLabel = useTypeLabel();
  const { timeZone } = data;
  const flows = useNumberFlows(data.flows);
  const { query, numbers, found, setFilters, clearFilters, setPage } = useNumberList(
    data.numbers,
    flows,
  );
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [dialog, setDialog] = useState<NumberDialog["kind"] | "add" | null>(null);

  const canManage = data.access === "manage";
  const stats = numberStats(numbers);
  const flowOf = (n: PhoneNumber) => flows.find((f) => f.id === n.flowId);
  const selected = numbers.filter((n) => picked.has(n.id));
  // A number that is still porting can't be changed.
  const editable = selected.filter((n) => !n.porting);
  const allPaused = editable.length > 0 && editable.every((n) => n.paused);
  const bulk = (kind: NumberDialog["kind"]) => ({
    ...bulkButton,
    disabled: editable.length === 0,
    onClick: () => setDialog(kind),
  });

  const text = "text-mini text-text-default";
  const columns: Column<PhoneNumber>[] = [
    {
      key: "number",
      header: t("columns.number"),
      cell: (n) => (
        <bdi className="text-mini font-medium text-text-strong">{formatPhone(n.phone)}</bdi>
      ),
    },
    {
      key: "calls",
      header: t("columns.calls"),
      className: `${text} tabular-nums`,
      cell: (n) => formatNumber(n.callsToday),
    },
    { key: "type", header: t("columns.type"), className: text, cell: typeLabel },
    {
      key: "flow",
      header: t("columns.flow"),
      className: text,
      cell: (n) => (n.porting ? t("portingIn") : <bdi>{flowOf(n)?.name ?? t("notAttached")}</bdi>),
    },
    {
      key: "rings",
      header: t("columns.rings"),
      className: text,
      cell: (n) => {
        const flow = flowOf(n);
        return <bdi>{flow ? (flow.rings ?? t("voicemail")) : "—"}</bdi>;
      },
    },
    {
      key: "status",
      header: t("columns.status"),
      cell: (n) => <Badge variant={badge[statusOf(n)]}>{t(`statuses.${statusOf(n)}`)}</Badge>,
    },
    {
      key: "recording",
      header: t("columns.recording"),
      className: text,
      cell: (n) => (n.porting ? "—" : t(n.recording ? "on" : "off")),
    },
    {
      key: "missed",
      header: t("columns.missed"),
      className: `${text} tabular-nums`,
      cell: (n) => (n.porting ? "—" : formatNumber(n.missedToday)),
    },
    {
      key: "added",
      header: t("columns.added"),
      className: text,
      cell: (n) => (n.addedAt ? formatDate(n.addedAt, locale, timeZone) : t("pending")),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle", { count: stats.total, live: formatNumber(stats.live) })}
        actions={
          canManage && (
            <>
              <Button asChild variant="outline" className={action}>
                <Link href="/channels/add">{t("addChannel")}</Link>
              </Button>
              <Button data-tour="add-number" className={action} onClick={() => setDialog("add")}>
                <Add />
                {t("add.open")}
              </Button>
            </>
          )
        }
      />
      <Notice label={t("notice.label")}>{t("notice.body")}</Notice>
      <ul className="grid grid-cols-2 gap-3 xl:grid-cols-5" aria-label={t("stats.label")}>
        <StatCard
          label={t("stats.total")}
          value={formatNumber(stats.total)}
          note={t("stats.totalNote", { count: stats.cities })}
          tone="neutral"
          icon={Call}
        />
        <StatCard
          label={t("stats.live")}
          value={formatNumber(stats.live)}
          note={t("stats.liveNote")}
          tone="positive"
          icon={Activity}
        />
        <StatCard
          label={t("stats.calls")}
          value={formatNumber(stats.callsToday)}
          note={t("stats.callsNote")}
          tone="neutral"
          icon={CallIncoming}
        />
        <StatCard
          label={t("stats.noFlow")}
          value={formatNumber(stats.noFlow)}
          note={t(stats.noFlow ? "stats.noFlowNote" : "stats.noFlowNone")}
          tone={stats.noFlow ? "negative" : "positive"}
          icon={Warning2}
        />
        <StatCard
          label={t("stats.porting")}
          value={formatNumber(stats.porting)}
          note={t(stats.porting ? "stats.portingNote" : "stats.portingNone")}
          tone={stats.porting ? "warning" : "neutral"}
          icon={ArrowSwapHorizontal}
        />
      </ul>
      <ListCard
        labels={listLabels}
        title={t("list.title")}
        subtitle={t("list.subtitle", { count: found.length })}
        search={{ label: t("list.search"), value: query.q, onChange: (q) => setFilters({ q }) }}
        selects={[
          {
            key: "type",
            label: t("columns.type"),
            allLabel: t("list.allTypes"),
            value: query.type,
            options: numberTypes.map((v) => ({ value: v, label: t(`types.${v}`) })),
            onChange: (v) => setFilters({ type: numberTypes.find((x) => x === v) ?? null }),
          },
          {
            key: "status",
            label: t("columns.status"),
            allLabel: t("list.allStatuses"),
            value: query.status,
            options: numberStatuses.map((v) => ({ value: v, label: t(`statuses.${v}`) })),
            onChange: (v) => setFilters({ status: numberStatuses.find((x) => x === v) ?? null }),
          },
          {
            key: "flow",
            label: t("columns.flow"),
            allLabel: t("list.allFlows"),
            value: query.flow,
            options: flows.map((f) => ({ value: f.id, label: f.name })),
            onChange: (flow) => setFilters({ flow }),
          },
          {
            key: "city",
            label: t("city"),
            allLabel: t("list.allCities"),
            value: query.city,
            options: cities.map((v) => ({ value: v, label: t(`cities.${v}`) })),
            onChange: (v) => setFilters({ city: cities.find((x) => x === v) ?? null }),
          },
        ]}
        columns={columns}
        total={numbers.length}
        found={found}
        page={query.page}
        onPageChange={setPage}
        onClearFilters={clearFilters}
        empty={{ icon: Call, title: t("list.emptyTitle"), body: t("list.emptyBody") }}
        selection={
          canManage
            ? {
                selected: new Set(selected.map((n) => n.id)),
                onChange: setPicked,
                rowLabel: (n) => common("list.selectRow", { name: formatPhone(n.phone) }),
                actions: (
                  <>
                    <Button {...bulk("flow")}>{t("flow.open")}</Button>
                    <Button {...bulk("recording")}>{t("recording.open")}</Button>
                    <SoonButton {...bulkButton} soonLabel={common("soon")}>
                      {t("callerId")}
                    </SoonButton>
                    <Button {...bulk(allPaused ? "resume" : "pause")}>
                      {t(allPaused ? "resume.open" : "pause.open")}
                    </Button>
                    <Button {...bulk("release")} variant="destructive">
                      {t("release.open")}
                    </Button>
                  </>
                ),
              }
            : undefined
        }
      />
      {dialog === "add" && <AddNumberDialog flows={flows} onClose={() => setDialog(null)} />}
      {dialog && dialog !== "add" && (
        <NumberDialogs
          dialog={{ kind: dialog, numbers: editable }}
          flows={flows}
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
