"use client";

import { useTranslations } from "next-intl";
import { ChannelIcon } from "@/components/icons/channel-icon";
import { cn } from "@/lib/utils";
import type { Conversation } from "../../lib/types";

/**
 * One row of the list. States (Figma 2490:221880): default = divider line,
 * hover = soft fill and no lines, selected = rounded (16px) fill, no border.
 */
export function ConversationRow({
  conversation: c,
  selected,
  divider,
  onSelect,
}: {
  conversation: Conversation;
  selected: boolean;
  /** Show the bottom line (off next to the selected row). */
  divider: boolean;
  onSelect: () => void;
}) {
  const t = useTranslations("Chat");
  return (
    <li
      // Hovering a row hides the line above it too (the previous row's border).
      className={selected ? undefined : "[&:has(+li:hover)>button]:border-b-transparent"}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected ? "true" : undefined}
        className={cn(
          // Every row has a 1px border on all sides so selecting doesn't shift content.
          "flex w-full gap-3 border border-transparent p-4 text-start transition-[background-color]",
          divider && "border-b-line",
          selected
            ? "rounded-2xl bg-surface-muted"
            : "hover:rounded-2xl hover:border-transparent hover:bg-surface-muted/60",
        )}
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-muted text-xs font-semibold text-avatar-text">
          {c.initials}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          {/* dir="auto": English names and previews keep their own direction in the Arabic UI;
              self-start keeps each line on the page's start side. */}
          <span className="flex items-center justify-between gap-2">
            <span dir="auto" className="truncate text-[13px] font-medium text-text-strong">
              {c.name}
            </span>
            <bdi className="shrink-0 text-[11px] text-text-muted">{c.time}</bdi>
          </span>
          <span
            dir="auto"
            className="max-w-full self-start truncate pt-0.5 text-xs text-text-muted"
          >
            {c.company}
          </span>
          <span dir="auto" className="max-w-full self-start truncate pt-2 text-xs text-text-muted">
            {c.preview}
          </span>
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
}
