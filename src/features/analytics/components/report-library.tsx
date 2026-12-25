"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { DocumentText } from "@/components/icons";
import { TimeChart } from "@/components/shared/charts";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DataTable } from "@/components/shared/data-table";
import { EmptyLine, EmptyState } from "@/components/shared/empty-state";
import { SectionCard } from "@/components/shared/section-card";
import { SelectField } from "@/components/shared/select-field";
import { SoonButton } from "@/components/shared/soon-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { PersonName } from "@/features/organization";
import { formatAgo, formatNumber } from "@/lib/format";
import { useExport } from "../hooks/use-export";
import { useReportWords } from "../hooks/use-report-words";
import { clearExports, setDelivery, useAnalyticsStore } from "../lib/store";
import {
  builderGroups,
  builderMetrics,
  type AnalyticsPageData,
  type BuilderGroup,
  type BuilderMetric,
  type ExportFile,
  type ReportLibrary,
  type Unit,
} from "../lib/types";

const small = "h-8 rounded-lg px-2.5 text-mini font-medium";

/** 10.11 Saved reports, deliveries, the report builder and downloads (Figma 628:50069). */
export function ReportLibraryView({
  library,
  data,
}: {
  library: ReportLibrary;
  data: AnalyticsPageData;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 xl:grid-cols-[2.2fr_1fr]">
        <SavedReports library={library} />
        <Deliveries library={library} />
      </div>
      <ReportBuilder library={library} data={data} />
      <ExportHistory library={library} data={data} />
    </div>
  );
}

function SavedReports({ library }: { library: ReportLibrary }) {
  const t = useTranslations("Analytics.library");
  const common = useTranslations("Common");
  const words = useReportWords();
  const delivery = useAnalyticsStore((s) => s.delivery);
  return (
    <SectionCard
      title={t("saved")}
      subtitle={t("savedSubtitle")}
      action={
        <SoonButton variant="ghost" className={small} soonLabel={common("soon")}>
          {t("newReport")}
        </SoonButton>
      }
    >
      {library.saved.length ? (
        <DataTable
          label={t("saved")}
          rows={library.saved}
          rowKey={(r) => r.id}
          columns={[
            {
              key: "report",
              header: t("columns.report"),
              className: "whitespace-nowrap",
              cell: (r) => t(`reports.${r.id}`),
            },
            {
              key: "owner",
              header: t("columns.owner"),
              className: "whitespace-nowrap",
              cell: (r) => <PersonName name={r.owner.name} />,
            },
            {
              key: "scope",
              header: t("columns.scope"),
              className: "whitespace-nowrap",
              cell: (r) => <bdi>{words.name(r.scope)}</bdi>,
            },
            {
              key: "lastRun",
              header: t("columns.lastRun"),
              className: "whitespace-nowrap",
              cell: (r) => <bdi>{words.name({ date: r.lastRun })}</bdi>,
            },
            {
              key: "status",
              header: t("columns.status"),
              cell: (r) => {
                const on = r.delivery && (delivery[r.id] ?? true);
                return (
                  <Badge variant={on ? "positive" : "neutral"}>
                    {t(on ? "scheduled" : "manual")}
                  </Badge>
                );
              },
            },
          ]}
        />
      ) : (
        <EmptyLine>{t("savedEmpty")}</EmptyLine>
      )}
    </SectionCard>
  );
}

function Deliveries({ library }: { library: ReportLibrary }) {
  const t = useTranslations("Analytics.library");
  const delivery = useAnalyticsStore((s) => s.delivery);
  const planned = library.saved.flatMap((r) => (r.delivery ? [{ ...r, plan: r.delivery }] : []));
  return (
    <SectionCard title={t("delivery")} subtitle={t("deliverySubtitle")}>
      {planned.length ? (
        <ul className="flex flex-col gap-2">
          {planned.map((r) => {
            const name = t(`reports.${r.id}`);
            return (
              <li
                key={r.id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-page p-3.5"
              >
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="truncate text-mini font-medium">{name}</span>
                  <span className="text-micro text-text-muted">
                    {t("plan", {
                      when: t(`every.${r.plan.every}`, { time: r.plan.time }),
                      format: r.plan.format,
                      count: r.plan.recipients,
                    })}
                  </span>
                </span>
                <Switch
                  aria-label={t("deliverySwitch", { report: name })}
                  checked={delivery[r.id] ?? true}
                  onCheckedChange={(on) => setDelivery(r.id, on)}
                />
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyLine>{t("deliveryEmpty")}</EmptyLine>
      )}
    </SectionCard>
  );
}

const units: Record<BuilderMetric, Unit> = {
  calls: "count",
  conversations: "count",
  csat: "rating",
  sla: "percent",
};

function ReportBuilder({ library, data }: { library: ReportLibrary; data: AnalyticsPageData }) {
  const t = useTranslations("Analytics.library.builder");
  const page = useTranslations("Analytics");
  const words = useReportWords();
  const save = useExport(data);
  const [metric, setMetric] = useState<BuilderMetric>("calls");
  const [group, setGroup] = useState<BuilderGroup>("agent");
  const [output, setOutput] = useState<"chart" | "table">("chart");
  const unit = units[metric];
  const rows = library.builder[metric][group].map((r) => ({
    // Day names repeat on longer periods, dates don't; the page's words already handle both.
    label:
      typeof r.name === "object" && "person" in r.name && output === "chart"
        ? r.name.person.name.split(" ")[0]
        : words.name(r.name),
    value: r.value,
  }));
  const empty = rows.length === 0 || (unit === "count" && rows.every((r) => r.value === 0));
  const title = t("title", { metric: t(`metrics.${metric}`), group: t(`groups.${group}`) });
  return (
    <SectionCard
      title={t("heading")}
      subtitle={t("subtitle")}
      action={
        <Button
          variant="ghost"
          className={small}
          disabled={empty}
          onClick={() =>
            save(`${metric}-by-${group}`, { tab: "reports" }, [
              [t(`groups.${group}`), t(`metrics.${metric}`)],
              ...library.builder[metric][group].map((r) => [
                words.name(r.name),
                words.value(r.value, unit).replace(/[\u2066-\u2069]/g, ""),
              ]),
            ])
          }
        >
          {page("exportCsv")}
        </Button>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SelectField
          label={t("metric")}
          value={metric}
          onChange={setMetric}
          options={builderMetrics.map((value) => ({ value, label: t(`metrics.${value}`) }))}
        />
        <SelectField
          label={t("group")}
          value={group}
          onChange={setGroup}
          options={builderGroups.map((value) => ({ value, label: t(`groups.${value}`) }))}
        />
        <SelectField
          label={t("output")}
          value={output}
          onChange={setOutput}
          options={(["chart", "table"] as const).map((value) => ({
            value,
            label: t(`outputs.${value}`),
          }))}
        />
      </div>
      <p className="text-micro text-text-muted">{t("filterNote")}</p>
      <div className="flex flex-col gap-3 rounded-2xl bg-page p-4">
        <h3 className="text-mini font-medium">{title}</h3>
        {empty ? (
          <EmptyLine>{page("empty.title")}</EmptyLine>
        ) : output === "chart" ? (
          <TimeChart
            kind="columns"
            label={title}
            series={[{ key: metric, label: t(`metrics.${metric}`), color: 1 }]}
            points={rows.map((r) => ({ label: r.label, values: { [metric]: r.value } }))}
            format={(n) => words.value(n, unit)}
          />
        ) : (
          <DataTable
            label={title}
            rows={rows}
            rowKey={(r) => r.label}
            columns={[
              {
                key: "name",
                header: t(`groups.${group}`),
                cell: (r) => <bdi>{r.label}</bdi>,
              },
              {
                key: "value",
                header: t(`metrics.${metric}`),
                className: "text-end tabular-nums",
                cell: (r) => <bdi>{words.value(r.value, unit)}</bdi>,
              },
            ]}
          />
        )}
      </div>
    </SectionCard>
  );
}

const fileSize = (bytes: number) =>
  bytes >= 1_048_576
    ? `${(bytes / 1_048_576).toFixed(1)} MB`
    : bytes >= 1024
      ? `${formatNumber(Math.round(bytes / 1024))} KB`
      : `${bytes} B`;

function ExportHistory({ library, data }: { library: ReportLibrary; data: AnalyticsPageData }) {
  const t = useTranslations("Analytics.library");
  const page = useTranslations("Analytics");
  const locale = useLocale();
  const { exports, cleared } = useAnalyticsStore();
  const [clearing, setClearing] = useState(false);
  const files: ExportFile[] = [...exports, ...(cleared ? [] : library.exports)];
  // Files from this session are newer than the page.
  const now = Math.max(data.now, ...exports.map((f) => Date.parse(f.at)));
  return (
    <SectionCard
      title={t("history")}
      subtitle={t("historySubtitle")}
      action={
        files.length > 0 && (
          <Button variant="ghost" className={small} onClick={() => setClearing(true)}>
            {t("clear")}
          </Button>
        )
      }
    >
      {files.length ? (
        <DataTable
          label={t("history")}
          rows={files}
          rowKey={(f) => f.id}
          columns={[
            { key: "file", header: t("columns.file"), cell: (f) => <bdi dir="ltr">{f.file}</bdi> },
            {
              key: "report",
              header: t("columns.report"),
              className: "whitespace-nowrap",
              cell: (f) =>
                "saved" in f.report ? t(`reports.${f.report.saved}`) : page(`tabs.${f.report.tab}`),
            },
            {
              key: "by",
              header: t("columns.by"),
              className: "whitespace-nowrap",
              cell: (f) => <PersonName name={f.by.name} />,
            },
            {
              key: "size",
              header: t("columns.size"),
              className: "whitespace-nowrap",
              cell: (f) => <bdi dir="ltr">{fileSize(f.size)}</bdi>,
            },
            {
              key: "when",
              header: t("columns.when"),
              className: "whitespace-nowrap",
              cell: (f) => <bdi>{formatAgo(f.at, now, locale)}</bdi>,
            },
            {
              key: "status",
              header: t("columns.status"),
              cell: (f) => (
                <Badge variant={f.expired ? "neutral" : "positive"}>
                  {t(f.expired ? "expired" : "ready")}
                </Badge>
              ),
            },
          ]}
        />
      ) : (
        <EmptyState
          icon={DocumentText}
          title={t("historyEmpty")}
          description={t("historyEmptyBody")}
        />
      )}
      {clearing && (
        <ConfirmDialog
          title={t("clearTitle")}
          body={t("clearBody")}
          cancelLabel={t("cancel")}
          submitLabel={t("clear")}
          busyLabel={t("clearing")}
          failedLabel={t("clearFailed")}
          destructive
          onConfirm={async () => clearExports()}
          onClose={() => setClearing(false)}
        />
      )}
    </SectionCard>
  );
}
