"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { Add, Call, Hierarchy, Note1, TickCircle, Warning2 } from "@/components/icons";
import type { Column } from "@/components/shared/data-table";
import { ListCard } from "@/components/shared/list-card";
import { NoAccess } from "@/components/shared/no-access";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useListLabels } from "@/hooks/use-list-labels";
import { Link } from "@/i18n/navigation";
import { formatDate, formatNumber } from "@/lib/format";
import { formatPhone } from "@/lib/phone";
import { useFlowList } from "../../hooks/use-flow-list";
import {
  flowStats,
  flowStatuses,
  nextVersion,
  type FlowRow,
  type FlowsData,
  type FlowStatus,
} from "../../lib/flows";
import { AddFlowDialog } from "./add-flow-dialog";

const flowBadge = {
  published: "positive",
  changes: "warning",
  draft: "neutral",
} as const satisfies Record<FlowStatus, string>;

/** 11.8 Call flows, a tab of AI automation (no design yet; built like Queues). */
export function FlowsPage({ data, tabs }: { data: FlowsData; tabs: ReactNode }) {
  const t = useTranslations("Flows");
  if (data.access === "none")
    return <NoAccess title={t("noAccess.title")} body={t("noAccess.body")} />;
  return <Flows data={data} tabs={tabs} />;
}

function Flows({ data, tabs }: { data: Exclude<FlowsData, { access: "none" }>; tabs: ReactNode }) {
  const t = useTranslations("Flows");
  const automation = useTranslations("Automation");
  const locale = useLocale();
  const listLabels = useListLabels();
  const { query, rows, found, numbersWithoutFlow, setFilters, clearFilters, setPage } =
    useFlowList(data);
  const [adding, setAdding] = useState(false);
  const stats = flowStats(rows);

  const text = "text-mini text-text-default";
  const columns: Column<FlowRow>[] = [
    {
      key: "name",
      header: t("columns.name"),
      cell: ({ flow }) => (
        // The link covers the whole row.
        <Link
          href={`/automation/call-flows/${flow.id}`}
          className="text-mini font-medium text-text-strong outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"
        >
          <bdi>{flow.name}</bdi>
        </Link>
      ),
    },
    {
      key: "status",
      header: t("columns.status"),
      cell: ({ status }) => <Badge variant={flowBadge[status]}>{t(`statuses.${status}`)}</Badge>,
    },
    {
      key: "version",
      header: t("columns.version"),
      className: `${text} tabular-nums`,
      cell: ({ flow }) => <bdi>v{flow.published?.version ?? nextVersion(flow)}</bdi>,
    },
    {
      key: "numbers",
      header: t("columns.numbers"),
      className: text,
      cell: ({ numbers: [first, ...more] }) =>
        first ? (
          <>
            <bdi>{formatPhone(first.phone)}</bdi>
            {more.length > 0 && (
              <bdi className="ps-1 text-text-muted">{t("moreNumbers", { count: more.length })}</bdi>
            )}
          </>
        ) : (
          <span className="text-text-muted">{t("noNumbers")}</span>
        ),
    },
    {
      key: "issues",
      header: t("columns.issues"),
      className: text,
      cell: ({ errors }) =>
        errors ? (
          <span className="text-negative">{t("editor.errors", { count: errors })}</span>
        ) : (
          <span className="text-text-muted">{t("noIssues")}</span>
        ),
    },
    {
      key: "edited",
      header: t("columns.edited"),
      className: text,
      cell: ({ flow }) => (
        <>
          <bdi>{flow.editedBy}</bdi>{" "}
          <span className="text-text-muted">
            · {formatDate(flow.editedAt, locale, data.timeZone)}
          </span>
        </>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={automation("title")}
        subtitle={automation("subtitle")}
        actions={
          <Button className="h-10 rounded-xl px-4" onClick={() => setAdding(true)}>
            <Add />
            {t("add.open")}
          </Button>
        }
      />
      {tabs}
      <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4" aria-label={t("stats.label")}>
        <StatCard
          label={t("stats.published")}
          value={formatNumber(stats.published)}
          note={t("stats.publishedNote", { count: stats.total })}
          tone="neutral"
          icon={TickCircle}
        />
        <StatCard
          label={t("stats.drafts")}
          value={formatNumber(stats.unpublished)}
          note={t("stats.draftsNote")}
          tone="neutral"
          icon={Note1}
        />
        <StatCard
          label={t("stats.numbers")}
          value={formatNumber(stats.numbers)}
          note={t("stats.numbersNote", { count: numbersWithoutFlow })}
          tone={numbersWithoutFlow ? "warning" : "positive"}
          icon={Call}
        />
        <StatCard
          label={t("stats.issues")}
          value={formatNumber(stats.errors)}
          note={t(stats.errors ? "stats.issuesNote" : "stats.noIssues")}
          tone={stats.errors ? "negative" : "positive"}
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
            key: "status",
            label: t("columns.status"),
            allLabel: t("list.allStatuses"),
            value: query.status,
            options: flowStatuses.map((v) => ({ value: v, label: t(`statuses.${v}`) })),
            onChange: (v) => setFilters({ status: flowStatuses.find((x) => x === v) ?? null }),
          },
        ]}
        columns={columns}
        total={rows.length}
        found={found}
        page={query.page}
        onPageChange={setPage}
        onClearFilters={clearFilters}
        empty={{ icon: Hierarchy, title: t("list.emptyTitle"), body: t("list.emptyBody") }}
      />
      {adding && <AddFlowDialog onClose={() => setAdding(false)} />}
    </div>
  );
}
