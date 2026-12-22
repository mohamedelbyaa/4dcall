"use client";

import { useTranslations } from "next-intl";
import { Setting4 } from "@/components/icons";
import { useDirection } from "@/components/ui/direction";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const ANY = "any";

export interface MenuFilter {
  key: string;
  label: string;
  value: string | null;
  options: { value: string; label: string }[];
  onChange: (value: string | null) => void;
}

/** The sliders button at the end of the filter bar: filters used less often. */
export function MoreFilters({ filters, onClear }: { filters: MenuFilter[]; onClear: () => void }) {
  const t = useTranslations("Contacts.filters");
  const dir = useDirection();
  const active = filters.filter((f) => f.value !== null).length;
  return (
    <DropdownMenu dir={dir}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={active ? t("moreActive", { count: active }) : t("more")}
          className="relative flex size-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-text-strong outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-ring/50 dark:bg-page"
        >
          <Setting4 className="size-4" />
          {active > 0 && (
            <span className="absolute -end-1 -top-1 flex size-4 items-center justify-center rounded-full bg-brand text-micro font-medium text-white">
              {active}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52 rounded-xl p-1.5">
        {filters.map((f) => (
          <DropdownMenuSub key={f.key}>
            <DropdownMenuSubTrigger className="rounded-lg py-2">
              <span>{f.label}</span>
              {f.value !== null && (
                <span className="ms-auto max-w-24 truncate text-mini text-text-muted">
                  {f.options.find((o) => o.value === f.value)?.label}
                </span>
              )}
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="max-h-72 overflow-y-auto rounded-xl p-1.5">
              <DropdownMenuRadioGroup
                value={f.value ?? ANY}
                onValueChange={(v) => f.onChange(v === ANY ? null : v)}
              >
                <DropdownMenuRadioItem value={ANY}>{t("any")}</DropdownMenuRadioItem>
                {f.options.map((o) => (
                  <DropdownMenuRadioItem key={o.value} value={o.value}>
                    {o.label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        ))}
        {active > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="rounded-lg py-2" onSelect={onClear}>
              {t("clear")}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
