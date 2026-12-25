"use client";

import type { ReactNode } from "react";
import { useDirection } from "@/components/ui/direction";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { SearchInput } from "./search-input";

/** Radix Select can't hold an empty value, so "no filter" needs a name. */
const ALL = "all";

export interface FilterSelect {
  key: string;
  /** Name of the filter, for screen readers. */
  label: string;
  /** Shown while nothing is picked, and as the option that clears it. */
  allLabel: string;
  value: string | null;
  options: { value: string; label: string }[];
  onChange: (value: string | null) => void;
}

/**
 * Search field and selects above a table. filled = grey fields, outline = white fields with a
 * border, and space between the search and the selects (Figma 2241:134150). Extra controls go at the end as children.
 */
export function FilterBar({
  variant = "filled",
  search,
  selects,
  children,
  className,
}: {
  variant?: "filled" | "outline";
  search: { label: string; value: string; onChange: (value: string) => void };
  selects: FilterSelect[];
  children?: ReactNode;
  className?: string;
}) {
  const outline = variant === "outline";
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      <SearchInput
        variant={variant}
        label={search.label}
        value={search.value}
        onChange={(e) => search.onChange(e.target.value)}
        containerClassName={cn("min-w-60 flex-1", outline && "lg:me-40 [&>svg]:size-4")}
        className={outline ? "bg-surface ps-9 dark:bg-page" : "rounded-xl"}
      />
      {selects.map((s) => (
        <FilterSelectBox key={s.key} select={s} variant={variant} />
      ))}
      {children}
    </div>
  );
}

/** One filter by itself, for a page header. */
export function FilterSelectBox({
  select: s,
  variant = "outline",
}: {
  select: FilterSelect;
  variant?: "filled" | "outline";
}) {
  const dir = useDirection();
  const outline = variant === "outline";
  return (
    <Select value={s.value ?? ALL} onValueChange={(v) => s.onChange(v === ALL ? null : v)}>
      <SelectTrigger
        aria-label={s.label}
        className={cn(
          "h-10! max-w-56 rounded-xl text-text-strong shadow-none dark:bg-page dark:hover:bg-surface-muted",
          outline
            ? "gap-5 border-line bg-surface text-sm hover:bg-surface-muted [&>svg]:text-text-strong! [&>svg]:opacity-100"
            : "gap-3 border-transparent bg-page text-body-xxs",
        )}
      >
        {/* Given here, not only by Radix, so the server-rendered page isn't blank. */}
        <SelectValue>
          {s.options.find((o) => o.value === s.value)?.label ?? s.value ?? s.allLabel}
        </SelectValue>
      </SelectTrigger>
      <SelectContent dir={dir} position="popper" align="end">
        <SelectItem value={ALL}>{s.allLabel}</SelectItem>
        {s.options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
