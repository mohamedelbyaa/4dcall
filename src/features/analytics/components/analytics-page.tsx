"use client";

import { useQueryStates } from "nuqs";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { Chart2 } from "@/components/icons";
import { EmptyState } from "@/components/shared/empty-state";
import { FilterSelectBox } from "@/components/shared/filter-bar";
import { NoAccess } from "@/components/shared/no-access";
import { PageHeader } from "@/components/shared/page-header";
import { PageTabs } from "@/components/shared/page-tabs";
import { SoonButton } from "@/components/shared/soon-button";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useExport } from "../hooks/use-export";
import { useReportWords } from "../hooks/use-report-words";
import { filterParsers, filterQuery, ranges, reportChannels } from "../lib/filters";
import { reportCsv } from "../lib/report-csv";
import {
  reportHref,
  reportTabs,
  type AnalyticsData,
  type AnalyticsPageData,
  type ReportTab,
} from "../lib/types";
import { ReportLibraryView } from "./report-library";
import { ReportView } from "./report-view";
import { WeeklyReportView } from "./weekly-report";

const action = "h-10 rounded-xl px-4 text-sm font-medium";

/** 10.1 – 10.11 (Figma 628:47007 – 628:51139). The filters are in the URL and the server counts. */
export function AnalyticsPage({ data, tab }: { data: AnalyticsData; tab: ReportTab }) {
  const t = useTranslations("Analytics");
  if (data.access === "none") {
    return <NoAccess title={t("noAccess.title")} body={t("noAccess.body")} />;
  }
  return <Analytics data={data} tab={tab} />;
}

function Analytics({ data, tab }: { data: AnalyticsPageData; tab: ReportTab }) {
  const t = useTranslations("Analytics");
  const common = useTranslations("Common");
  const words = useReportWords();
  const save = useExport(data);
  const [loading, startTransition] = useTransition();
  const [filters, setFilters] = useQueryStates(filterParsers, { shallow: false, startTransition });
  const { period, content, team } = data;
  const weekly = content.tab === "weekly";
  const report = "report" in content ? content.report : null;
  const filtered = Boolean(filters.channel || filters.queue);
  const dates = {
    from: words.name({ date: period.from }),
    to: words.name({ date: period.to }),
    timeZone: data.timeZone,
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={team ? t("teamTitle", { team }) : t("title")}
        subtitle={weekly ? t("weeklySubtitle") : t("subtitle", dates)}
        actions={
          !weekly && (
            <>
              <FilterSelectBox
                select={{
                  key: "range",
                  label: t("filters.range"),
                  allLabel: t("filters.ranges.7d"),
                  value: filters.range === "7d" ? null : filters.range,
                  options: ranges
                    .filter((r) => r !== "7d")
                    .map((value) => ({ value, label: t(`filters.ranges.${value}`) })),
                  onChange: (v) => void setFilters({ range: ranges.find((r) => r === v) ?? null }),
                }}
              />
              <FilterSelectBox
                select={{
                  key: "channel",
                  label: t("filters.channel"),
                  allLabel: t("filters.allChannels"),
                  value: filters.channel,
                  options: reportChannels.map((value) => ({ value, label: words.name(value) })),
                  onChange: (v) =>
                    void setFilters({ channel: reportChannels.find((c) => c === v) ?? null }),
                }}
              />
              <FilterSelectBox
                select={{
                  key: "queue",
                  label: t("filters.queue"),
                  allLabel: t("filters.allQueues"),
                  // A queue this user can't see is ignored by the server, so it isn't shown either.
                  value: data.queues.some((q) => q.id === filters.queue) ? filters.queue : null,
                  options: data.queues.map((q) => ({ value: q.id, label: q.name })),
                  onChange: (queue) => void setFilters({ queue }),
                }}
              />
              {tab !== "reports" && (
                <Button
                  variant="outline"
                  className={action}
                  disabled={!report}
                  onClick={() =>
                    report && save(`analytics-${tab}`, { tab }, reportCsv(report, words))
                  }
                >
                  {t("export")}
                </Button>
              )}
              <SoonButton className={action} soonLabel={common("soon")}>
                {t("schedule")}
              </SoonButton>
            </>
          )
        }
      />
      <PageTabs
        dense
        label={t("tabsLabel")}
        active={tab}
        soonLabel={common("soon")}
        tabs={reportTabs.map((key) => ({
          key,
          label: t(`tabs.${key}`),
          href: filterQuery(reportHref(key), filters),
        }))}
      />
      <div
        aria-busy={loading}
        className={cn("transition-opacity", loading && "pointer-events-none opacity-50")}
      >
        {content.tab === "reports" ? (
          <ReportLibraryView library={content.library} data={data} />
        ) : content.tab === "weekly" ? (
          <WeeklyReportView weekly={content.weekly} data={data} />
        ) : content.report ? (
          <ReportView report={content.report} tab={tab} data={data} />
        ) : (
          <EmptyState
            icon={Chart2}
            title={t("empty.title")}
            description={t("empty.body")}
            className="rounded-[32px] bg-surface py-24"
            action={
              filtered && (
                <Button
                  variant="outline"
                  className={action}
                  onClick={() => void setFilters({ channel: null, queue: null })}
                >
                  {common("list.clearFilters")}
                </Button>
              )
            }
          />
        )}
      </div>
    </div>
  );
}
