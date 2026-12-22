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

/** Search field and selects above a table. Extra controls go at the end as children. */
export function FilterBar({
  search,
  selects,
  children,
  className,
}: {
  search: { label: string; value: string; onChange: (value: string) => void };
  selects: FilterSelect[];
  children?: ReactNode;
  className?: string;
}) {
  const dir = useDirection();
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      <SearchInput
        variant="filled"
        label={search.label}
        value={search.value}
        onChange={(e) => search.onChange(e.target.value)}
        containerClassName="min-w-60 flex-1"
        className="rounded-xl"
      />
      {selects.map((s) => (
        <Select
          key={s.key}
          value={s.value ?? ALL}
          onValueChange={(v) => s.onChange(v === ALL ? null : v)}
        >
          <SelectTrigger
            aria-label={s.label}
            className="h-10! max-w-56 gap-3 rounded-xl border-transparent bg-page text-body-xxs text-text-strong shadow-none dark:bg-page dark:hover:bg-surface-muted"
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
      ))}
      {children}
    </div>
  );
}
