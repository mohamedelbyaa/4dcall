"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { DataTable, type Column } from "@/components/shared/data-table";
import { EmptyLine } from "@/components/shared/empty-state";
import { SectionCard } from "@/components/shared/section-card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { formatDate, formatDayRange, formatNumber } from "@/lib/format";
import { useSection } from "../../hooks/use-section";
import { daysBetween, hoursValid, shiftsProblem, splitShift } from "../../lib/settings";
import type { Holiday, HoursSettings, LoadedSettings, WorkDay } from "../../lib/types";
import { AddButton, RowButton } from "../item-dialog";
import { SettingsFrame } from "../settings-frame";
import { useHoursText } from "../use-hours-text";
import { HolidayDialog } from "./holiday-dialog";

/** 14.2 Hours and holidays (Figma 628:64981). */
export function HoursPage({ data, saved }: { data: LoadedSettings; saved: HoursSettings }) {
  const t = useTranslations("Settings.hours");
  const page = useSection("hours", saved, data.viewer.name);
  const { days, holidays } = page.value;
  const setDay = (day: WorkDay) =>
    page.set({ days: days.map((d) => (d.day === day.day ? day : d)) });
  return (
    <SettingsFrame
      data={data}
      section="hours"
      saving={page}
      invalid={hoursValid(page.value) ? undefined : t("fixHours")}
    >
      <div className="grid items-start gap-3 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <SectionCard
          tour="hours"
          title={t("week")}
          subtitle={t("weekNote", { timeZone: data.timeZone })}
        >
          <ul className="flex flex-col divide-y divide-line">
            {days.map((d) => (
              <DayRow key={d.day} day={d} onChange={setDay} />
            ))}
          </ul>
        </SectionCard>
        <SectionCard title={t("usedBy")}>
          <dl className="flex flex-col gap-3">
            {(["flows", "sla", "queues", "automations"] as const).map((key) => (
              <div key={key} className="flex flex-col gap-0.5">
                <dt className="text-mini font-medium text-text-strong">{t(`uses.${key}.title`)}</dt>
                <dd className="text-micro text-text-muted">
                  {t(`uses.${key}.body`, { count: data.flows })}
                </dd>
              </div>
            ))}
          </dl>
        </SectionCard>
      </div>
      <Holidays
        holidays={holidays}
        by={data.viewer.name}
        onChange={(next) => page.set({ holidays: next })}
      />
    </SettingsFrame>
  );
}

function DayRow({ day, onChange }: { day: WorkDay; onChange: (day: WorkDay) => void }) {
  const t = useTranslations("Settings.hours");
  const { dayName } = useHoursText();
  const name = dayName(day.day);
  const problem = day.open ? shiftsProblem(day.shifts) : null;
  const canSplit = day.shifts.length === 1 && splitShift(day.shifts[0]).length === 2;
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2.5 text-mini">
      <span className="w-20 text-text-strong">{name}</span>
      <Switch
        aria-label={t("openOn", { day: name })}
        checked={day.open}
        onCheckedChange={(open) => onChange({ ...day, open })}
      />
      {day.open ? (
        <div className="flex min-w-0 basis-full flex-wrap items-center gap-x-3 gap-y-2 sm:flex-1 sm:basis-0">
          {day.shifts.map((shift, i) => (
            <span key={i} className="flex flex-wrap items-center gap-1.5">
              {(["from", "to"] as const).map((end) => (
                <span key={end} className="flex items-center gap-1.5">
                  {end === "to" && <span aria-hidden="true">–</span>}
                  <Input
                    type="time"
                    aria-label={t(end, { day: name, shift: i + 1 })}
                    aria-invalid={problem ? true : undefined}
                    value={shift[end]}
                    className="h-9 w-32 rounded-lg bg-page px-2 text-mini tabular-nums dark:bg-page"
                    onChange={(e) =>
                      onChange({
                        ...day,
                        shifts: day.shifts.map((s, n) =>
                          n === i ? { ...s, [end]: e.target.value } : s,
                        ),
                      })
                    }
                  />
                </span>
              ))}
            </span>
          ))}
          {canSplit && (
            <AddButton onClick={() => onChange({ ...day, shifts: splitShift(day.shifts[0]) })}>
              {t("split")}
              <span className="sr-only"> · {name}</span>
            </AddButton>
          )}
          {day.shifts.length === 2 && (
            <RowButton
              label={t("joinOf", { day: name })}
              onClick={() =>
                onChange({ ...day, shifts: [{ from: day.shifts[0].from, to: day.shifts[1].to }] })
              }
            >
              {t("join")}
            </RowButton>
          )}
          {problem && (
            <p role="alert" className="w-full text-micro text-negative">
              {t(`problems.${problem}`)}
            </p>
          )}
        </div>
      ) : (
        <span className="text-text-muted">{t("closed")}</span>
      )}
    </li>
  );
}

function Holidays({
  holidays,
  by,
  onChange,
}: {
  holidays: Holiday[];
  by: string;
  onChange: (holidays: Holiday[]) => void;
}) {
  const t = useTranslations("Settings.hours");
  const locale = useLocale();
  const [editing, setEditing] = useState<Holiday | "new" | null>(null);
  const nameOf = (h: Holiday) => (h.official ? t(`official.${h.official}`) : h.name);
  const moon = (h: Holiday) => h.official === "fitr" || h.official === "adha";
  const dates = (h: Holiday) => {
    const text =
      h.from === h.to
        ? formatDate(h.from, locale, "UTC")
        : `${formatDayRange(h.from, h.to, locale)} ${h.to.slice(0, 4)}`;
    return moon(h) ? t("approx", { dates: text }) : text;
  };
  const text = "text-mini text-text-default";
  const columns: Column<Holiday>[] = [
    {
      key: "name",
      header: t("holiday"),
      className: "text-mini font-medium text-text-strong",
      cell: (h) => <bdi>{nameOf(h)}</bdi>,
    },
    { key: "dates", header: t("dates"), className: text, cell: dates },
    {
      key: "days",
      header: t("days"),
      className: text,
      cell: (h) => formatNumber(daysBetween(h.from, h.to)),
    },
    {
      key: "source",
      header: t("source"),
      cell: (h) =>
        h.official ? (
          <Badge variant={moon(h) ? "warning" : "neutral"}>
            {t(moon(h) ? "sources.moon" : "sources.official")}
          </Badge>
        ) : (
          <Badge variant="outline">
            {t("sources.added", { name: (h.addedBy ?? "").split(" ")[0] })}
          </Badge>
        ),
    },
    {
      key: "edit",
      header: <span className="sr-only">{t("editHeader")}</span>,
      className: "text-end",
      cell: (h) => (
        <RowButton label={t("editOf", { name: nameOf(h) })} onClick={() => setEditing(h)}>
          {t("edit")}
        </RowButton>
      ),
    },
  ];
  const sorted = [...holidays].sort((a, b) => a.from.localeCompare(b.from));
  return (
    <SectionCard
      title={t("holidays")}
      subtitle={t("holidaysNote")}
      action={<AddButton onClick={() => setEditing("new")}>{t("add")}</AddButton>}
    >
      {sorted.length ? (
        <DataTable label={t("holidays")} columns={columns} rows={sorted} rowKey={(h) => h.id} />
      ) : (
        <EmptyLine>{t("noHolidays")}</EmptyLine>
      )}
      {editing && (
        <HolidayDialog
          holiday={editing === "new" ? null : editing}
          title={editing === "new" ? t("add") : t("editOf", { name: nameOf(editing) })}
          by={by}
          onClose={() => setEditing(null)}
          onDone={(h) => {
            onChange([...holidays.filter((x) => x.id !== h.id), h]);
            setEditing(null);
          }}
          onDelete={(h) => {
            onChange(holidays.filter((x) => x.id !== h.id));
            setEditing(null);
          }}
        />
      )}
    </SectionCard>
  );
}
