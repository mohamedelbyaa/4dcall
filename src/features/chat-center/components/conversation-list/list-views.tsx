"use client";

import { useTranslations } from "next-intl";
import { ChannelIcon } from "@/components/icons/channel-icon";
import { cn } from "@/lib/utils";
import type { ChannelView } from "../../lib/types";

const views: ChannelView[] = ["all", "call", "whatsapp", "ai", "instagram", "messenger"];

/** Channel view chips at the top of the list. The active one uses the brand gradient (Figma 2490:221880). */
export function ListViews({
  value,
  onChange,
}: {
  value: ChannelView;
  onChange: (view: ChannelView) => void;
}) {
  const t = useTranslations("Chat");
  return (
    <div role="tablist" aria-label={t("list.views")} className="flex gap-[3px] pt-3">
      {views.map((v) => {
        const active = value === v;
        return (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={active}
            aria-label={t(`views.${v}`)}
            title={t(`views.${v}`)}
            onClick={() => onChange(v)}
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-full border text-[13px] font-semibold transition-colors",
              v === "all" ? "text-text-muted" : "text-text-strong",
              active
                ? "border-transparent bg-brand text-white"
                : "border-line bg-surface-muted hover:bg-line",
            )}
          >
            {v === "all" ? t("views.all") : <ChannelIcon view={v} className="size-[18px]" />}
          </button>
        );
      })}
    </div>
  );
}
