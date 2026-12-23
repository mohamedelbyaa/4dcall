import type { ComponentProps, ReactNode } from "react";
import { SearchNormal1 } from "@/components/icons";
import { cn } from "@/lib/utils";

const variantClass = {
  outline: "rounded-xl border border-line bg-surface-raised text-sm",
  filled: "rounded-[10px] bg-page text-body-xxs",
} as const;

/**
 * Search field with the magnifier at the start. `label` is read by screen readers and is
 * also the placeholder. outline = on a panel or header, filled = inside a floating card.
 */
export function SearchInput({
  label,
  variant = "outline",
  end,
  containerClassName,
  className,
  ...props
}: Omit<ComponentProps<"input">, "type"> & {
  label: string;
  variant?: keyof typeof variantClass;
  /** Shown at the end of the field, e.g. a shortcut hint. */
  end?: ReactNode;
  containerClassName?: string;
}) {
  return (
    <label className={cn("relative block w-full", containerClassName)}>
      <span className="sr-only">{label}</span>
      <SearchNormal1 className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-text-muted" />
      <input
        type="search"
        placeholder={label}
        {...props}
        className={cn(
          "h-10 w-full ps-8 pe-3 text-text-strong outline-none placeholder:text-text-muted focus-visible:ring-2 focus-visible:ring-ring/40",
          variantClass[variant],
          className,
        )}
      />
      {end}
    </label>
  );
}
