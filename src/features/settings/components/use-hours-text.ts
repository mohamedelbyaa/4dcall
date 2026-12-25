"use client";

import { useLocale, useTranslations } from "next-intl";
import { intlLocale } from "@/lib/format";
import { hoursSummary } from "../lib/settings";
import type { Weekday, WorkDay } from "../lib/types";

/** Names of days, and "Sun – Thu, 08:00–17:00". */
export function useHoursText() {
  const t = useTranslations("Settings.hours");
  const locale = useLocale();
  // 3 January 2027 is a Sunday.
  const dayName = (day: Weekday, weekday: "long" | "short" = "long") =>
    new Intl.DateTimeFormat(intlLocale(locale), { weekday, timeZone: "UTC" }).format(
      Date.UTC(2027, 0, 3 + day),
    );
  const summary = (days: WorkDay[]) => {
    const s = hoursSummary(days);
    if (!s) return t("closedAll");
    return t("summary", {
      first: dayName(s.first, "short"),
      last: dayName(s.last, "short"),
      from: s.from,
      to: s.to,
    });
  };
  return { dayName, summary };
}
