"use client";

import { useTranslations } from "next-intl";
import { SearchNormal1 } from "@/components/icons";
import { usePalette } from "../../lib/palette-store";

/** The header's search field: a button that opens the search. An icon on a phone. */
export function SearchTrigger() {
  const t = useTranslations("Shell");
  const show = usePalette((s) => s.show);
  return (
    <button
      type="button"
      aria-label={t("search")}
      aria-haspopup="dialog"
      aria-keyshortcuts="Meta+K Control+K"
      onClick={() => show()}
      className="flex h-9 items-center gap-2 rounded-xl text-sm text-text-strong outline-none focus-visible:ring-2 focus-visible:ring-ring/40 max-md:w-9 max-md:justify-center max-md:hover:bg-surface-muted md:w-64 md:border md:border-line md:bg-surface md:ps-3 md:pe-2"
    >
      <SearchNormal1 className="size-[18px] shrink-0 text-text-muted md:size-3.5" />
      <span className="flex-1 truncate text-start max-md:hidden">{t("search")}</span>
      <kbd className="rounded border border-line px-1.5 py-0.5 text-[11px] font-medium text-text-muted max-md:hidden">
        ⌘ K
      </kbd>
    </button>
  );
}
