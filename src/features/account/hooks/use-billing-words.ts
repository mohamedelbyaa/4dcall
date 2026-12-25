import { useLocale, useTranslations } from "next-intl";
import { formatDate, formatNumber, intlLocale } from "@/lib/format";
import type { BillingDocument, Cycle, PaymentCard } from "../lib/types";

/** Amounts, dates and cards as text. Dates here are calendar days, so they're read as UTC. */
export function useBillingWords() {
  const t = useTranslations("Billing");
  const locale = useLocale();
  const day = (iso: string) => formatDate(iso, locale, "UTC");
  /** 257715 → "SAR 2,577.15". Halalas only when there are any. */
  const money = (halalas: number) => {
    const digits = halalas % 100 ? 2 : 0;
    const amount = (halalas / 100).toLocaleString("en-US", {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
    return t("money", { amount });
  };
  return {
    money,
    day,
    card: (c: PaymentCard) => `\u2066${c.brand} •• ${c.last4}\u2069`,
    expiry: (c: PaymentCard) =>
      `\u2066${String(c.expires.month).padStart(2, "0")}/${String(c.expires.year).slice(2)}\u2069`,
    cycle: (c: Cycle) => t(`cycles.${c}.title`),
    /** The month a subscription starts in, the day of anything else. */
    period: (d: BillingDocument) =>
      d.type === "subscription"
        ? new Intl.DateTimeFormat(intlLocale(locale), {
            month: "short",
            year: "numeric",
            timeZone: "UTC",
          }).format(Date.parse(d.date))
        : day(d.date),
    count: formatNumber,
  };
}
