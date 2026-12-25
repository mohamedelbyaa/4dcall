"use client";

import { useLocale, useTranslations } from "next-intl";
import type {
  CompanySize,
  Country,
  Currency,
  DateFormat,
  Industry,
  Language,
  TimeZone,
  WorkWeek,
} from "../../lib/types";

/** The words for the coded values of the profile. */
export function useProfileValues() {
  const t = useTranslations("Organization.profile.values");
  const locale = useLocale();
  const currencyName = new Intl.DisplayNames([locale], { type: "currency" });
  return {
    industry: (v: Industry) => t(`industry.${v}`),
    size: (v: CompanySize) => t("size", { range: `\u2066${v.replace("-", "–")}\u2069` }),
    country: (v: Country) => t(`country.${v}`),
    timeZone: (v: TimeZone) => t(`timeZone.${v.split("/")[1] as "Riyadh"}`),
    workWeek: (v: WorkWeek) => t(`workWeek.${v}`),
    currency: (v: Currency) => `${currencyName.of(v)} (\u2066${v}\u2069)`,
    language: (v: Language) => t(`language.${v}`),
    dateFormat: (v: DateFormat) => t(`dateFormat.${v}`),
    channel: (v: string) => t(`channel.${v}`),
  };
}
