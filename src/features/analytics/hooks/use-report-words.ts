"use client";

import { useLocale, useTranslations } from "next-intl";
import { useMemo } from "react";
import { useUnits } from "@/hooks/use-units";
import { formatNumber, formatPercent, intlLocale } from "@/lib/format";
import type { ReportWords } from "../lib/report-csv";
import type { Cell, Name, Note, Tone, Unit } from "../lib/types";

/** Keeps "+12.4%" in one piece, sign first, inside Arabic text. */
const ltr = (text: string) => `\u2066${text}\u2069`;
const sign = (n: number) => (n > 0 ? "+" : n < 0 ? "−" : "");
const signed = (n: number, suffix = "") => ltr(`${sign(n)}${formatNumber(Math.abs(n))}${suffix}`);

/** 1 January 2023 was a Sunday. */
const sunday = Date.UTC(2023, 0, 1);

/** Names, numbers and changes of a report as text in the page's language. */
export function useReportWords() {
  const t = useTranslations("Analytics");
  const units = useUnits();
  const locale = useLocale();

  return useMemo(() => {
    const date = (options: Intl.DateTimeFormatOptions, at: string | number) =>
      new Intl.DateTimeFormat(intlLocale(locale), { timeZone: "UTC", ...options }).format(
        new Date(at),
      );

    const name = (n: Name): string => {
      if (typeof n === "string") return t(`names.${n}`);
      if ("text" in n) return n.text;
      if ("person" in n) return n.person.name;
      if ("weekday" in n) return date({ weekday: "short" }, sunday + n.weekday * 86_400_000);
      return date({ day: "numeric", month: "short" }, n.date);
    };

    const value = (v: number | null | undefined, unit: Unit): string => {
      if (v === null || v === undefined) return "—";
      switch (unit) {
        case "count":
          return formatNumber(v);
        case "percent":
          return formatPercent(v);
        case "seconds":
          return v >= 3600 ? units.minutes(Math.round(v / 60)) : units.seconds(v);
        case "minutes": {
          if (v < 1440) return units.minutes(v);
          const hours = Math.round(v / 60);
          return hours % 24
            ? t("units.dayHour", { d: Math.floor(hours / 24), h: hours % 24 })
            : t("units.day", { d: hours / 24 });
        }
        case "rating":
          return v.toFixed(1);
        case "score":
          return ltr(`${sign(v)}${Math.abs(v).toFixed(2)}`);
      }
    };

    /** The same amount as a difference: "+2m 6s", "−0.4". */
    const difference = (v: number, unit: Unit) => `${ltr(sign(v))}${value(Math.abs(v), unit)}`;

    const cell = (c: Cell | undefined, unit?: Unit): string => {
      if (c === null || c === undefined) return "—";
      if (typeof c === "number") return value(c, unit ?? "count");
      if (typeof c === "object" && "badge" in c) return t(`badges.${c.badge}`, c.values);
      if (typeof c === "object" && "unit" in c)
        return c.signed ? difference(c.value, c.unit) : value(c.value, c.unit);
      return name(c);
    };

    const note = (n: Note): { text: string; tone: Tone } => {
      if (n.kind === "text")
        return { text: t(`notes.${n.key}`, n.values), tone: n.tone ?? "neutral" };
      if (n.kind === "time") {
        return {
          text: t(n.change < 0 ? "notes.faster" : "notes.slower", {
            time: value(Math.abs(n.change), n.unit),
          }),
          tone: n.change < 0 ? "positive" : "negative",
        };
      }
      const text =
        n.kind === "percent"
          ? signed(n.change, "%")
          : n.kind === "points"
            ? t("notes.points", { change: signed(n.change) })
            : signed(n.change);
      return { text, tone: n.change * n.good >= 0 ? "positive" : "negative" };
    };

    const words: ReportWords = {
      name,
      value,
      cell,
      metric: (key) => t(`metrics.${key}.label`),
      column: (key) => t(`columns.${key}`),
      card: (key) => t(`cards.${key}.title`),
      headers: { metric: t("csv.metric"), value: t("csv.value") },
    };
    return { ...words, note };
  }, [t, units, locale]);
}
