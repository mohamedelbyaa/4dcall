"use client";

import { useTranslations } from "next-intl";
import type { City, NumberType } from "../../lib/numbers";

/** "Riyadh local", "Unified 9200". */
export function useTypeLabel() {
  const t = useTranslations("Numbers");
  return ({ type, city }: { type: NumberType; city: City | null }) =>
    type === "local" && city ? t("localIn", { city: t(`cities.${city}`) }) : t(`types.${type}`);
}
