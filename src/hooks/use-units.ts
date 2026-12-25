import { useTranslations } from "next-intl";

/** Short times and changes in words, e.g. "4m 52s", "31h 20m", "up 3 points". */
export function useUnits() {
  const t = useTranslations("Common.units");
  return {
    /** 72 → "1m 12s". */
    seconds: (total: number) => {
      const m = Math.floor(total / 60);
      const s = Math.round(total % 60);
      if (m === 0) return t("sec", { s });
      return s ? t("minSec", { m, s }) : t("min", { m });
    },
    /** 190 → "3h 10m". */
    minutes: (total: number) => {
      const h = Math.floor(total / 60);
      const m = Math.round(total % 60);
      if (h === 0) return t("min", { m });
      return m ? t("hourMin", { h, m }) : t("hour", { h });
    },
    points: (n: number) => t("points", { count: n }),
    /** The amount is already formatted and has no sign. */
    change: (n: number, amount: string) =>
      n === 0 ? t("same") : t(n > 0 ? "up" : "down", { amount }),
  };
}
