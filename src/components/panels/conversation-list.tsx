"use client";

import { SearchNormal1, SearchZoomOut1 } from "@/components/icons";
import { useTranslations } from "next-intl";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDirection } from "@/components/ui/direction";
import { cn } from "@/lib/utils";
import { ChannelIcon } from "@/components/icons/channel-icon";
import type { ListFilters } from "@/features/conversations/filter";
import type { ChannelView, Conversation } from "@/features/conversations/types";

const views: ChannelView[] = ["all", "call", "whatsapp", "ai", "instagram", "messenger"];

interface Props {
  conversations: Conversation[];
  openCount: number;
  filters: ListFilters;
  onFiltersChange: (f: ListFilters) => void;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

/**
 * Conversation list panel (Figma "Sidebar", 2408:78236): header with open count,
 * channel view chips, search, status filter and the rows. Data and filter state
 * come from the parent, so other screens can reuse it.
 */
export function ConversationList({
  conversations,
  openCount,
  filters,
  onFiltersChange,
  selectedId,
  onSelect,
}: Props) {
  const t = useTranslations("Chat");
  const dir = useDirection();
  const set = (patch: Partial<ListFilters>) => onFiltersChange({ ...filters, ...patch });

  return (
    <section
      aria-label={t("list.title")}
      className="flex min-h-0 flex-col overflow-hidden rounded-[32px] bg-surface"
    >
      <div className="px-4 py-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">{t("list.title")}</h2>
          <span className="rounded-full bg-surface-muted px-2.5 py-1 text-xs font-semibold text-text-muted">
            {t("list.open", { count: openCount })}
          </span>
        </div>

        <div role="tablist" aria-label={t("list.views")} className="flex gap-[3px] pt-4">
          {views.map((v) => {
            const active = filters.view === v;
            return (
              <button
                key={v}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={t(`views.${v}`)}
                title={t(`views.${v}`)}
                onClick={() => set({ view: v })}
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-full border border-line text-[13px] font-semibold transition-colors",
                  v === "all" ? "text-text-muted" : "text-text-strong",
                  // Active view uses the brand gradient (Figma 2408:78236).
                  active ? "border-transparent bg-brand text-white" : "hover:bg-surface-muted",
                )}
              >
                {v === "all" ? t("views.all") : <ChannelIcon view={v} className="size-[18px]" />}
              </button>
            );
          })}
        </div>

        <label className="relative mt-3 block">
          <span className="sr-only">{t("list.search")}</span>
          <SearchNormal1 className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-text-muted" />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => set({ query: e.target.value })}
            placeholder={t("list.search")}
            className="h-10 w-full rounded-xl border border-line bg-surface ps-8 pe-3 text-sm text-text-strong outline-none placeholder:text-text-muted focus-visible:ring-2 focus-visible:ring-ring/40"
          />
        </label>

        {/* Figma "Chat center 1": channel filter lives in the view chips above, so only status here. */}
        <div className="pt-3">
          <Select
            value={filters.status}
            onValueChange={(v) => set({ status: v as ListFilters["status"] })}
          >
            <SelectTrigger
              aria-label={t("list.status")}
              className="h-10! w-full gap-1 rounded-xl border-line bg-surface ps-4 pe-3 text-text-strong *:data-[slot=select-value]:line-clamp-none"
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
      </div>

      {conversations.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
          <SearchZoomOut1 className="size-6 text-text-muted" />
          <p className="text-sm font-medium text-text-strong">{t("list.emptyTitle")}</p>
          <p className="text-xs text-text-muted">{t("list.emptyBody")}</p>
          <button
            type="button"
            onClick={() =>
              onFiltersChange({ view: "all", query: "", channel: "all", status: "all" })
            }
            className="mt-1 text-xs font-medium text-accent-text hover:underline"
          >
            {t("list.clear")}
          </button>
        </div>
      ) : (
        <ul className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-4 pb-4">
          {conversations.map((c, i) => {
            const selected = c.id === selectedId;
            // Rows are split by a line, except around the selected (rounded) row.
            const divider = !selected && conversations[i + 1]?.id !== selectedId;
            return (
              <li
                key={c.id}
                // Hovering a row hides the line above it too (the previous row's border).
                className={selected ? undefined : "[&:has(+li:hover)>button]:border-b-transparent"}
              >
                <button
                  type="button"
                  onClick={() => onSelect(c.id)}
                  aria-current={selected ? "true" : undefined}
                  className={cn(
                    // Every row has a 1px border on all sides so selecting doesn't shift content.
                    "flex w-full gap-3 border border-transparent p-4 text-start transition-[background-color]",
                    divider && "border-b-line",
                    selected
                      ? "rounded-3xl border-line bg-surface-muted"
                      : "hover:rounded-3xl hover:border-transparent hover:bg-surface-muted/60",
                  )}
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-muted text-xs font-semibold text-avatar-text">
                    {c.initials}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-text-strong">
                        {c.name}
                      </span>
                      <span className="shrink-0 text-[11px] text-text-muted">{c.time}</span>
                    </span>
                    <span className="truncate pt-0.5 text-xs text-text-muted">{c.company}</span>
                    <span className="truncate pt-2 text-xs text-text-muted">{c.preview}</span>
                    <span className="flex items-center justify-between gap-2 pt-2">
                      <span className="flex min-w-0 gap-1 overflow-hidden">
                        {(c.ai ? (["ai"] as const) : c.channels).map((ch) => (
                          <span
                            key={ch}
                            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line bg-surface-muted py-1 ps-1.5 pe-2 text-xs text-text-muted"
                          >
                            <ChannelIcon view={ch} className="size-4" />
                            {t(`badge.${ch}`)}
                          </span>
                        ))}
                      </span>
                      {c.unread > 0 && (
                        <span
                          aria-label={t("list.unread", { count: c.unread })}
                          className="flex size-5 shrink-0 items-center justify-center rounded-full bg-red-600 text-[11px] font-semibold text-white"
                        >
                          {c.unread}
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
