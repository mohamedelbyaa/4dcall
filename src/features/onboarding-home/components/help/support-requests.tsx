"use client";

import { useLocale, useTranslations } from "next-intl";
import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";
import { MessageQuestion } from "@/components/icons";
import type { Column } from "@/components/shared/data-table";
import { ListCard } from "@/components/shared/list-card";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useListLabels } from "@/hooks/use-list-labels";
import { useNow } from "@/hooks/use-now";
import { Link } from "@/i18n/navigation";
import { daysAgo, formatAgo, formatDate, formatNumber } from "@/lib/format";
import { withSaved } from "@/lib/list";
import { cn } from "@/lib/utils";
import {
  filterRequests,
  inRequestTab,
  requestCategories,
  requestPriorities,
  requestTabs,
  type RequestPriority,
  type RequestStatus,
  type SupportRequest,
} from "../../lib/help";
import { useSupportStore } from "../../lib/support-store";
import type { SupportData } from "../../services/get-support";
import { RequestSheet } from "./request-sheet";

const statusBadge = {
  open: "neutral",
  waiting: "warning",
  resolved: "positive",
  closed: "neutral",
} as const satisfies Record<RequestStatus, string>;
const priorityBadge = {
  high: "negative",
  normal: "neutral",
  low: "neutral",
} as const satisfies Record<RequestPriority, string>;

export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  const t = useTranslations("Help");
  return <Badge variant={statusBadge[status]}>{t(`statuses.${status}`)}</Badge>;
}

/** What the organization asked the 4DCall team (Figma H4). One opens beside the list (H5). */
export function SupportRequests({ data, by }: { data: SupportData; by: string }) {
  const t = useTranslations("Help");
  const labels = useListLabels();
  const locale = useLocale();
  const now = useNow(data.now);
  const saved = useSupportStore((s) => s.requests);
  const [query, setQuery] = useQueryStates({
    tab: parseAsStringLiteral(requestTabs).withDefault("all"),
    q: parseAsString.withDefault(""),
    category: parseAsStringLiteral(requestCategories),
    priority: parseAsStringLiteral(requestPriorities),
    page: parseAsInteger.withDefault(1),
    request: parseAsString,
  });
  const requests = withSaved(data.requests, saved);
  const found = filterRequests(requests, query);
  const opened = requests.find((r) => r.id === query.request);

  const text = "text-mini text-text-default";
  const columns: Column<SupportRequest>[] = [
    {
      key: "id",
      header: t("columns.id"),
      cell: (r) => (
        <bdi className="text-mini font-medium whitespace-nowrap text-text-muted">{r.id}</bdi>
      ),
    },
    {
      key: "subject",
      header: t("columns.subject"),
      className: "min-w-56 max-w-md",
      cell: (r) => (
        // The button covers the whole row.
        <button
          type="button"
          onClick={() => void setQuery({ request: r.id })}
          className="block max-w-full truncate text-start text-mini font-medium text-text-strong outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"
        >
          <bdi>{r.subject}</bdi>
        </button>
      ),
    },
    {
      key: "category",
      header: t("columns.category"),
      cell: (r) => <span className={text}>{t(`categories.${r.category}`)}</span>,
    },
    {
      key: "priority",
      header: t("columns.priority"),
      cell: (r) => (
        <Badge variant={priorityBadge[r.priority]}>{t(`priorities.${r.priority}`)}</Badge>
      ),
    },
    {
      key: "status",
      header: t("columns.status"),
      cell: (r) => <RequestStatusBadge status={r.status} />,
    },
    {
      key: "updated",
      header: t("columns.updated"),
      cell: (r) => (
        <span className={cn(text, "whitespace-nowrap")}>
          {daysAgo(r.updatedAt, new Date(now), data.timeZone) < 7
            ? formatAgo(r.updatedAt, now, locale)
            : formatDate(r.updatedAt, locale, data.timeZone)}
        </span>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("requestsTitle")}
        subtitle={t("requestsSubtitle")}
        actions={
          <>
            <Button asChild variant="outline" className="h-10 rounded-xl px-4">
              <Link href="/help">{t("title")}</Link>
            </Button>
            <Button asChild className="h-10 rounded-xl px-4">
              <Link href="/help/contact">{t("newRequest")}</Link>
            </Button>
          </>
        }
      />
      <div role="group" aria-label={t("columns.status")} className="flex flex-wrap gap-1">
        {requestTabs.map((tab) => (
          <button
            key={tab}
            type="button"
            aria-pressed={query.tab === tab}
            onClick={() => void setQuery({ tab, page: null })}
            className={cn(
              "h-10 rounded-xl px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
              query.tab === tab
                ? "bg-surface text-text-strong"
                : "text-text-muted hover:text-text-strong",
            )}
          >
            {t(`requestTabs.${tab}`)}{" "}
            <span className="text-micro text-text-muted">
              {formatNumber(requests.filter((r) => inRequestTab(r, tab)).length)}
            </span>
          </button>
        ))}
      </div>
      <ListCard
        labels={labels}
        title={t("requestsList")}
        subtitle={t("requestsListHint")}
        search={{
          label: t("requestsSearch"),
          value: query.q,
          onChange: (q) => void setQuery({ q: q || null, page: null }),
        }}
        selects={[
          {
            key: "category",
            label: t("columns.category"),
            allLabel: t("allCategories"),
            value: query.category,
            options: requestCategories.map((value) => ({ value, label: t(`categories.${value}`) })),
            onChange: (v) =>
              void setQuery({
                category: requestCategories.find((c) => c === v) ?? null,
                page: null,
              }),
          },
          {
            key: "priority",
            label: t("columns.priority"),
            allLabel: t("anyPriority"),
            value: query.priority,
            options: requestPriorities.map((value) => ({ value, label: t(`priorities.${value}`) })),
            onChange: (v) =>
              void setQuery({
                priority: requestPriorities.find((p) => p === v) ?? null,
                page: null,
              }),
          },
        ]}
        columns={columns}
        total={requests.length}
        found={found}
        page={query.page}
        onPageChange={(page) => void setQuery({ page })}
        onClearFilters={() => void setQuery(null)}
        empty={{
          icon: MessageQuestion,
          title: t("requestsEmpty"),
          body: t("requestsEmptyBody"),
        }}
      />
      <RequestSheet
        request={opened ?? null}
        by={by}
        now={now}
        timeZone={data.timeZone}
        onClose={() => void setQuery({ request: null })}
      />
    </div>
  );
}
