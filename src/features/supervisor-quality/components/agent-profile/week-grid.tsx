import { useLocale, useTranslations } from "next-intl";
import { useUnits } from "@/hooks/use-units";
import { intlLocale } from "@/lib/format";
import { cn } from "@/lib/utils";
import { clock, lateMinutes, plannedMinutes, workedMinutes } from "../../lib/agents";
import type { ShiftDay, WorkedPart } from "../../lib/types";

const START = 7 * 60;
const END = 19 * 60;
const hours = [7, 9, 11, 13, 15, 17, 19];
const at = (minute: number) =>
  `${((Math.min(END, Math.max(START, minute)) - START) / (END - START)) * 100}%`;
const width = (from: number, to: number) =>
  `${((Math.min(END, to) - Math.max(START, from)) / (END - START)) * 100}%`;

const partClass: Record<WorkedPart["kind"], string> = {
  worked: "bg-chart-2",
  break: "bg-chart-5",
  late: "bg-negative",
};

/** One week: the planned shift on top, what happened under it. Time runs left to right in Arabic too. */
export function WeekGrid({
  days,
  today,
  minute,
}: {
  days: ShiftDay[];
  /** YYYY-MM-DD. */
  today: string;
  /** Minutes after midnight, now. */
  minute: number;
}) {
  const t = useTranslations("Agents.schedule.grid");
  const locale = useLocale();
  const units = useUnits();
  const dayName = new Intl.DateTimeFormat(intlLocale(locale), {
    weekday: "short",
    day: "numeric",
    timeZone: "UTC",
  });
  const row = "grid min-w-[720px] grid-cols-[88px_1fr_104px] items-center gap-3";

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-micro text-text-muted">
        <Key className="border border-line-strong bg-surface-muted">{t("shift")}</Key>
        <Key className={partClass.worked}>{t("worked")}</Key>
        <Key className={partClass.break}>{t("break")}</Key>
        <Key className={partClass.late}>{t("late")}</Key>
      </ul>
      <div className="overflow-x-auto">
        <div aria-hidden="true" className={cn(row, "text-micro text-text-muted")}>
          <span />
          <div dir="ltr" className="relative h-5">
            {hours.map((h) => (
              <span
                key={h}
                style={{ left: at(h * 60) }}
                className="absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full"
              >
                {clock(h * 60)}
              </span>
            ))}
          </div>
          <span />
        </div>
        <ul>
          {days.map((d) => {
            const late = lateMinutes(d);
            const worked = workedMinutes(d);
            const current = d.date === today;
            return (
              <li
                key={d.date}
                aria-current={current ? "date" : undefined}
                className={cn(row, "border-t border-line py-2", current && "bg-page")}
              >
                <span
                  className={cn(
                    "ps-2 text-mini",
                    current ? "font-semibold text-text-strong" : "text-text-muted",
                  )}
                >
                  {dayName.format(new Date(`${d.date}T12:00:00Z`))}
                </span>
                {d.shift ? (
                  <div dir="ltr" className="relative h-11">
                    {hours.map((h) => (
                      <span
                        key={h}
                        style={{ left: at(h * 60) }}
                        className="absolute inset-y-0 w-px bg-line"
                      />
                    ))}
                    <span
                      style={{ left: at(d.shift.from), width: width(d.shift.from, d.shift.to) }}
                      className="absolute top-0 flex h-6 items-center overflow-hidden rounded-md border border-line-strong bg-surface-muted px-2 text-micro whitespace-nowrap text-text-strong"
                    >
                      {clock(d.shift.from)}–{clock(d.shift.to)}
                    </span>
                    {d.parts.map((p) => (
                      <span
                        key={p.from}
                        title={`${t(p.kind)} ${clock(p.from)}–${clock(p.to)}`}
                        style={{ left: at(p.from), width: `calc(${width(p.from, p.to)} - 2px)` }}
                        className={cn("absolute bottom-0 h-3 rounded-xs", partClass[p.kind])}
                      />
                    ))}
                    {current && minute > START && minute < END && (
                      <span
                        title={t("now")}
                        style={{ left: at(minute) }}
                        className="absolute inset-y-0 w-0.5 bg-negative"
                      />
                    )}
                  </div>
                ) : (
                  <p className="text-mini text-text-muted">{t("off")}</p>
                )}
                <span className="flex flex-col pe-2 text-end">
                  <bdi className="text-mini font-medium text-text-strong">
                    {d.parts.length
                      ? units.minutes(worked)
                      : d.shift
                        ? units.minutes(plannedMinutes(d))
                        : "—"}
                  </bdi>
                  {d.shift && (
                    <span className={cn("text-micro", late ? "text-negative" : "text-text-muted")}>
                      {late
                        ? t("lateBy", { time: units.minutes(late) })
                        : t(d.parts.length ? "workedNote" : "planned")}
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function Key({ className, children }: { className: string; children: string }) {
  return (
    <li className="flex items-center gap-1.5">
      <span aria-hidden="true" className={cn("h-2 w-4 rounded-xs", className)} />
      {children}
    </li>
  );
}
