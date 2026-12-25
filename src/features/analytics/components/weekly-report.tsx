"use client";

import { useLocale, useTranslations } from "next-intl";
import { Chart2 } from "@/components/icons";
import { DataTable } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { SectionCard } from "@/components/shared/section-card";
import { SoonButton } from "@/components/shared/soon-button";
import { Badge } from "@/components/ui/badge";
import { PersonName } from "@/features/organization";
import { formatDayRange } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AnalyticsPageData, WeeklyReport } from "../lib/types";
import { Metrics, ReportCardView } from "./report-view";

const good = ["sla", "csat", "handleTime"] as const;
const attention = ["missed", "delivery", "billing"] as const;
const action = "h-10 rounded-xl px-4 text-sm font-medium";

/** 10.10 The written report of the last complete week (Figma 628:50922). */
export function WeeklyReportView({
  weekly,
  data,
}: {
  weekly: WeeklyReport | null;
  data: Pick<AnalyticsPageData, "viewer" | "period">;
}) {
  const t = useTranslations("Analytics.weekly");
  const common = useTranslations("Common");
  const locale = useLocale();
  if (!weekly) {
    return (
      <EmptyState
        icon={Chart2}
        title={t("none.title")}
        description={t("none.body")}
        className="rounded-[32px] bg-surface py-24"
      />
    );
  }
  const { period, report, actions } = weekly;
  const list = (keys: readonly string[], group: "good" | "attention") => (
    <ul className="flex flex-col gap-3.5">
      {keys.map((key) => (
        <li key={key} className="flex gap-2.5">
          <span
            aria-hidden="true"
            className={cn(
              "mt-1 size-2 shrink-0 rounded-full",
              group === "good" ? "bg-positive" : "bg-negative",
            )}
          />
          <span className="flex flex-col gap-1 text-mini">
            <span className="font-semibold">{t(`${group}.${key}.title`)}</span>
            <span className="text-text-muted">{t(`${group}.${key}.body`)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="flex flex-col gap-3">
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-[32px] bg-surface p-5">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="text-h8 font-semibold">
            {t("title", { dates: formatDayRange(period.from, period.to, locale) })}
          </h2>
          <p className="text-micro text-text-muted">{t("subtitle", { count: 4 })}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{t("generated")}</Badge>
          <SoonButton variant="outline" className={action} soonLabel={common("soon")}>
            {t("download")}
          </SoonButton>
          <SoonButton className={action} soonLabel={common("soon")}>
            {t("send")}
          </SoonButton>
        </div>
      </section>
      <Metrics metrics={report.metrics} />
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <SectionCard title={t("summaryTitle")}>
          <p className="text-sm leading-relaxed text-text-muted">{t("summary")}</p>
        </SectionCard>
        {report.rows.flat().map((card) => (
          <ReportCardView key={card.key} card={card} tab="weekly" data={data} />
        ))}
        <SectionCard title={t("goodTitle")}>{list(good, "good")}</SectionCard>
        <SectionCard title={t("attentionTitle")}>{list(attention, "attention")}</SectionCard>
      </div>
      <SectionCard title={t("actionsTitle")} subtitle={t("actionsSubtitle")}>
        <DataTable
          label={t("actionsTitle")}
          rows={actions}
          rowKey={(r) => r.key}
          columns={[
            {
              key: "action",
              header: t("columns.action"),
              cell: (r) => <span className="font-medium">{t(`actions.${r.key}.title`)}</span>,
            },
            {
              key: "why",
              header: t("columns.why"),
              cell: (r) => <span className="text-text-muted">{t(`actions.${r.key}.why`)}</span>,
            },
            {
              key: "owner",
              header: t("columns.owner"),
              className: "whitespace-nowrap",
              cell: (r) => <PersonName name={r.owner.name} />,
            },
            {
              key: "impact",
              header: t("columns.impact"),
              cell: (r) => (
                <Badge variant={r.impact === "high" ? "positive" : "warning"}>
                  {t(`impact.${r.impact}`)}
                </Badge>
              ),
            },
          ]}
        />
      </SectionCard>
    </div>
  );
}
