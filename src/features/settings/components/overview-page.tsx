"use client";

import { useLocale, useTranslations } from "next-intl";
import { CardLink } from "@/components/shared/card-link";
import { DividedList } from "@/components/shared/divided-list";
import { SectionCard } from "@/components/shared/section-card";
import { Badge } from "@/components/ui/badge";
import type { SettingsSection } from "@/features/organization";
import { formatDate } from "@/lib/format";
import { useSettingsStore } from "../lib/store";
import type { LoadedSettings, Settings } from "../lib/types";
import { SettingsFrame } from "./settings-frame";
import { useHoursText } from "./use-hours-text";

const groups = {
  when: ["hours", "notifications"],
  labels: ["tickets", "tags", "dispositions", "fields"],
  agents: ["replies", "routing"],
  kept: ["recording", "retention"],
} as const;
type Row = (typeof groups)[keyof typeof groups][number];

/** 14.1 Overview (Figma 628:64785): every page with what is set now. Owner and Admin only. */
export function OverviewPage({ data }: { data: LoadedSettings }) {
  const t = useTranslations("Settings.overview");
  const sections = useTranslations("Settings.sections");
  const locale = useLocale();
  const edits = useSettingsStore((s) => s.settings);
  const savedNow = useSettingsStore((s) => s.saved);
  const hoursText = useHoursText();
  // An Owner or Admin gets every page.
  const s = { ...data.settings, ...edits } as Settings;
  const lines: Record<Row, string> = {
    hours: t("hours", {
      hours: hoursText.summary(s.hours.days),
      count: s.hours.holidays.length,
    }),
    notifications: t("notifications"),
    tickets: t("tickets", { count: s.tickets.categories.length }),
    tags: t("tags", {
      count: s.tags.items.length,
      unused: s.tags.items.filter((i) => i.uses === 0).length,
    }),
    dispositions: t("dispositions", { count: s.dispositions.codes.length }),
    fields: t("fields", { count: s.fields.items.length }),
    replies: t("replies", { count: s.replies.items.length }),
    routing: t("routing", { count: data.queues }),
    recording: t(s.recording.record ? "recordingOn" : "recordingOff", {
      languages: s.recording.languages,
      summary: String(s.recording.summary),
    }),
    retention: t("retention", {
      recordings: Number(s.recording.keep.recordings),
      transcripts: Number(s.recording.keep.transcripts),
    }),
  };
  const href = (row: Row) =>
    row === "routing"
      ? "/organization/queues"
      : row === "retention"
        ? "/settings/recording#retention"
        : `/settings/${row}`;
  const titleOf = (row: Row) =>
    row === "routing" || row === "retention" ? t(`${row}Title`) : sections(`${row}.title`);

  const status = (row: Row) => {
    if (row === "routing") return null;
    if (row === "retention")
      return (
        <>
          <span className="text-micro text-text-muted">{t("legal")}</span>
          <Badge variant="negative">{t("review")}</Badge>
        </>
      );
    const last = savedNow[row as SettingsSection] ?? data.saved[row as SettingsSection];
    if (!last) return <Badge variant="warning">{t("default")}</Badge>;
    return (
      <>
        <span className="text-micro text-text-muted">
          <bdi>{last.by.split(" ")[0]}</bdi> · {formatDate(last.at, locale, data.timeZone)}
        </span>
        <Badge variant="positive">{t("set")}</Badge>
      </>
    );
  };

  return (
    <SettingsFrame data={data} section="overview">
      {(Object.keys(groups) as (keyof typeof groups)[]).map((group) => (
        <SectionCard key={group} title={t(`groups.${group}`)}>
          <DividedList>
            {groups[group].map((row) => (
              <li
                key={row}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3"
              >
                <div className="flex min-w-0 flex-1 basis-56 flex-col gap-0.5">
                  <p className="text-body-xxs font-medium text-text-strong">{titleOf(row)}</p>
                  <p className="text-micro text-text-muted">{lines[row]}</p>
                </div>
                <div className="flex items-center gap-3">
                  {status(row)}
                  <CardLink href={href(row)}>
                    {t("open")} <span className="sr-only">{titleOf(row)}</span>
                  </CardLink>
                </div>
              </li>
            ))}
          </DividedList>
        </SectionCard>
      ))}
    </SettingsFrame>
  );
}
