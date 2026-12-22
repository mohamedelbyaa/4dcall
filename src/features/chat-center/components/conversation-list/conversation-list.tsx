"use client";

import { useTranslations } from "next-intl";
import { SearchZoomOut1 } from "@/components/icons";
import { emptyFilters, type ListFilters as Filters } from "../../lib/filter";
import type { Conversation } from "../../lib/types";
import { ConversationRow } from "./conversation-row";
import { ListFilters } from "./list-filters";
import { ListViews } from "./list-views";

export interface ConversationListProps {
  conversations: Conversation[];
  openCount: number;
  filters: Filters;
  onFiltersChange: (f: Filters) => void;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

/**
 * Left sidebar of the Chat center (Figma "Sidebar", 2490:221880): header with open count,
 * channel views, search, status filter and the rows. Data and filter state come from the parent.
 */
export function ConversationList({
  conversations,
  openCount,
  filters,
  onFiltersChange,
  selectedId,
  onSelect,
}: ConversationListProps) {
  const t = useTranslations("Chat");
  const set = (patch: Partial<Filters>) => onFiltersChange({ ...filters, ...patch });

  return (
    <section
      aria-label={t("list.title")}
      className="flex min-h-0 flex-col overflow-hidden rounded-[20px] bg-surface"
    >
      <div className="px-4 pt-4 pb-2">
        <div className="flex items-center justify-between">
          <h2 className="text-base leading-none font-semibold">{t("list.title")}</h2>
          <span className="rounded-full bg-surface-muted px-2.5 py-1 text-xs font-semibold text-text-muted">
            {t("list.open", { count: openCount })}
          </span>
        </div>
        <ListViews value={filters.view} onChange={(view) => set({ view })} />
        <ListFilters filters={filters} onChange={set} />
      </div>

      {conversations.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
          <SearchZoomOut1 className="size-6 text-text-muted" />
          <p className="text-sm font-medium text-text-strong">{t("list.emptyTitle")}</p>
          <p className="text-xs text-text-muted">{t("list.emptyBody")}</p>
          <button
            type="button"
            onClick={() => onFiltersChange(emptyFilters)}
            className="mt-1 text-xs font-medium text-accent-text hover:underline"
          >
            {t("list.clear")}
          </button>
        </div>
      ) : (
        <ul className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-4 pb-4">
          {conversations.map((c, i) => {
            const selected = c.id === selectedId;
            return (
              <ConversationRow
                key={c.id}
                conversation={c}
                selected={selected}
                // Rows are split by a line, except around the selected (rounded) row.
                divider={!selected && conversations[i + 1]?.id !== selectedId}
                onSelect={() => onSelect(c.id)}
              />
            );
          })}
        </ul>
      )}
    </section>
  );
}
