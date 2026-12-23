"use client";

import { useTranslations } from "next-intl";
import { SearchInput } from "@/components/shared/search-input";
import { useDirection } from "@/components/ui/direction";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ListFilters as Filters } from "../../lib/filter";

/** Search box and status filter under the view chips. */
export function ListFilters({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (patch: Partial<Filters>) => void;
}) {
  const t = useTranslations("Chat");
  const dir = useDirection();
  return (
    <>
      <SearchInput
        label={t("list.search")}
        value={filters.query}
        onChange={(e) => onChange({ query: e.target.value })}
        containerClassName="mt-3"
      />

      {/* Figma "Chat center 1": the channel filter is the view chips, so only status here. */}
      <div className="pt-3">
        <Select
          value={filters.status}
          onValueChange={(v) => onChange({ status: v as Filters["status"] })}
        >
          <SelectTrigger
            aria-label={t("list.status")}
            className="h-10! w-full gap-1 rounded-xl border-line bg-surface-raised ps-3 pe-3 text-[13px] text-text-muted transition-colors hover:bg-surface-muted *:data-[slot=select-value]:line-clamp-none [&>svg]:size-3 [&>svg]:opacity-100"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent dir={dir}>
            <SelectItem value="all">{t("filters.allStatuses")}</SelectItem>
            <SelectItem value="open">{t("status.open")}</SelectItem>
            <SelectItem value="pending">{t("status.pending")}</SelectItem>
            <SelectItem value="resolved">{t("status.resolved")}</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </>
  );
}
