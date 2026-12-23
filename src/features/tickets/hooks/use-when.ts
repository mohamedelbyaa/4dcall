"use client";

import { useLocale } from "next-intl";
import { daysAgo, formatDate, formatTime } from "@/lib/format";

/** "09:42" today, "1 Dec 2026" before that. */
export function useWhen(now: number, timeZone: string) {
  const locale = useLocale();
  return (iso: string) =>
    daysAgo(iso, new Date(now), timeZone) === 0
      ? formatTime(iso, timeZone)
      : formatDate(iso, locale, timeZone);
}
