import { useTranslations } from "next-intl";
import type { ListLabels } from "@/components/shared/list-card";

/** The translated words of a ListCard. */
export function useListLabels(): ListLabels {
  const t = useTranslations("Common.list");
  return {
    select: t("select"),
    selected: (count) => t("selected", { count }),
    clearSelection: t("clearSelection"),
    clearFilters: t("clearFilters"),
    noResultsTitle: t("noResultsTitle"),
    noResultsBody: t("noResultsBody"),
    previous: t("previous"),
    next: t("next"),
    showing: (range) => t("showing", range),
  };
}
