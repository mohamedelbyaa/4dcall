"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Activity, Calendar, CalendarTick, Clock, Pause } from "@/components/icons";
import { EmptyLine } from "@/components/shared/empty-state";
import { FactRow } from "@/components/shared/fact-row";
import { SectionCard } from "@/components/shared/section-card";
import { SoonButton } from "@/components/shared/soon-button";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { useDirection } from "@/components/ui/direction";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUnits } from "@/hooks/use-units";
import { formatDate, formatDayRange, formatPercent } from "@/lib/format";
import { clock, weekTotals } from "../../lib/agents";
import { leaveKinds, weeks, type AgentReport, type Week } from "../../lib/types";
import { WeekGrid } from "./week-grid";

const leaveBadge = { approved: "positive", waiting: "warning", taken: "neutral" } as const;
const action = "h-10 rounded-xl px-4";

export function ScheduleTab({
  report,
  now,
  timeZone,
}: {
  report: AgentReport;
  now: number;
  timeZone: string;
}) {
  const t = useTranslations("Agents.schedule");
  const common = useTranslations("Common");
  const locale = useLocale();
  const dir = useDirection();
  const units = useUnits();
  const [week, setWeek] = useState<Week>("this");
  const { schedule } = report;
  const { pattern, balance } = schedule;
  const totals = weekTotals(schedule.weeks);

  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(new Date(now))
      .map((p) => [p.type, p.value]),
  );
  const today = `${parts.year}-${parts.month}-${parts.day}`;
  const minute = Number(parts.hour) * 60 + Number(parts.minute);
  const breaks =
    schedule.weeks.this.find((d) => d.date === today)?.parts.filter((p) => p.kind === "break")
      .length ?? 0;
  const booked = schedule.timeOff.filter((l) => l.kind === "annual" && l.status === "approved");
  const lengthOf = (l: { from: string; to: string }) =>
    Math.round((Date.parse(l.to) - Date.parse(l.from)) / 86_400_000) + 1;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-mini text-text-muted">
          {t("weekOf", { date: formatDate(schedule.weeks[week][0].date, locale, timeZone) })}
        </p>
        <div className="flex flex-wrap gap-2">
          <Select value={week} onValueChange={(v) => setWeek(v as Week)}>
            <SelectTrigger aria-label={t("week")} className="h-10! rounded-xl bg-surface">
              <SelectValue>{t(`weeks.${week}`)}</SelectValue>
            </SelectTrigger>
            <SelectContent dir={dir} position="popper" align="end">
              {weeks.map((w) => (
                <SelectItem key={w} value={w}>
                  {t(`weeks.${w}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <SoonButton variant="outline" className={action} soonLabel={common("soon")}>
            {t("requestTimeOff")}
          </SoonButton>
          <SoonButton className={action} soonLabel={common("soon")}>
            {t("editShifts")}
          </SoonButton>
        </div>
      </div>
      <ul
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
        aria-label={t("stats.label")}
      >
        <StatCard
          label={t("stats.scheduled")}
          value={units.minutes(totals.planned)}
          note={t("stats.shifts", { count: totals.shifts })}
          tone="neutral"
          icon={Calendar}
        />
        <StatCard
          label={t("stats.worked")}
          value={units.minutes(totals.worked)}
          note={t("stats.soFar")}
          tone="neutral"
          icon={Clock}
        />
        <StatCard
          label={t("stats.adherence")}
          value={formatPercent(schedule.adherence)}
          note={t("stats.team", { value: formatPercent(schedule.teamAdherence) })}
          tone={schedule.adherence >= schedule.teamAdherence ? "positive" : "warning"}
          icon={Activity}
        />
        <StatCard
          label={t("stats.breaks")}
          value={t("stats.breaksValue", { taken: breaks, total: 3 })}
          note={t("stats.lunch", { time: "13:00" })}
          tone="neutral"
          icon={Pause}
        />
        <StatCard
          label={t("stats.leave")}
          value={t("days", { count: balance.annual.left })}
          note={t("stats.booked", { count: booked.reduce((sum, l) => sum + lengthOf(l), 0) })}
          tone="neutral"
          icon={CalendarTick}
        />
      </ul>
      <SectionCard title={t("grid.title")} subtitle={t("grid.subtitle")}>
        <WeekGrid days={schedule.weeks[week]} today={today} minute={minute} />
      </SectionCard>
      <div className="grid gap-5 lg:grid-cols-2">
        <SectionCard title={t("timeOff.title")} subtitle={t("timeOff.subtitle")}>
          {schedule.timeOff.length === 0 ? (
            <EmptyLine>{t("timeOff.empty")}</EmptyLine>
          ) : (
            <ul>
              {schedule.timeOff.map((l) => (
                <li
                  key={l.id}
                  className="flex items-center gap-3 border-b border-line py-2.5 last:border-b-0"
                >
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-mini font-medium text-text-strong">
                      {formatDayRange(l.from, l.to, locale)}
                    </span>
                    <span className="text-micro text-text-muted">
                      {t(`timeOff.kinds.${l.kind}`)} · {t("days", { count: lengthOf(l) })}
                    </span>
                  </span>
                  <Badge variant={leaveBadge[l.status]}>{t(`timeOff.statuses.${l.status}`)}</Badge>
                </li>
              ))}
            </ul>
          )}
          <dl className="mt-auto grid grid-cols-3 gap-3">
            {leaveKinds.map((kind) => (
              <div key={kind} className="flex flex-col gap-1 rounded-2xl border border-line p-3">
                <dt className="text-micro text-text-muted">{t(`timeOff.kinds.${kind}`)}</dt>
                <dd className="text-mini font-semibold text-text-strong">
                  {t("timeOff.left", balance[kind])}
                </dd>
              </div>
            ))}
          </dl>
        </SectionCard>
        <SectionCard
          title={t("pattern.title")}
          subtitle={t("pattern.subtitle", { date: formatDate(pattern.since, locale, timeZone) })}
        >
          <dl>
            <FactRow label={t("pattern.name")}>
              <bdi>{pattern.name}</bdi> · {t("pattern.sunThu")}
            </FactRow>
            <FactRow label={t("pattern.hours")}>
              <bdi dir="ltr">
                {clock(pattern.from)}–{clock(pattern.to)}
              </bdi>
            </FactRow>
            <FactRow label={t("pattern.breaks")}>{t("pattern.breaksValue")}</FactRow>
            <FactRow label={t("pattern.evening")}>{t("pattern.eveningValue")}</FactRow>
            <FactRow label={t("pattern.overtime")}>{units.minutes(pattern.overtime)}</FactRow>
          </dl>
          <div className="mt-auto flex flex-wrap gap-2">
            <SoonButton variant="outline" className="rounded-xl" soonLabel={common("soon")}>
              {t("pattern.swap")}
            </SoonButton>
            <SoonButton variant="outline" className="rounded-xl" soonLabel={common("soon")}>
              {t("pattern.change")}
            </SoonButton>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
