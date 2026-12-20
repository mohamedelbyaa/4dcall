import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Selectable sidebar card (Figma "internal chat cart", 2408:78416):
 * default = no fill, hover = muted fill, selected = muted fill + border.
 */
export function SelectCard({
  selected,
  onSelect,
  className,
  children,
}: {
  selected?: boolean;
  onSelect?: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "flex w-full flex-col gap-1.5 rounded-2xl border px-3 py-2.5 text-start transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
        selected ? "border-line bg-surface-muted" : "border-transparent hover:bg-surface-muted",
        className,
      )}
    >
      {children}
    </button>
  );
}
