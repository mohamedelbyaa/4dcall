import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A titled card of a page (Figma "Card / …": radius 32, padding 20, gap 16).
 * `bare` drops the white fill for cards that sit inside a shared white row.
 */
export function SectionCard({
  title,
  subtitle,
  start,
  action,
  bare,
  className,
  tour,
  children,
}: {
  title: string;
  subtitle?: string;
  /** Before the title, e.g. a back button. */
  start?: ReactNode;
  action?: ReactNode;
  bare?: boolean;
  className?: string;
  /** Name a guided tour points at this card with. */
  tour?: string;
  children: ReactNode;
}) {
  return (
    <section
      data-tour={tour}
      className={cn(
        "flex min-w-0 flex-col gap-4 rounded-[32px] p-5",
        !bare && "bg-surface",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        {start}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 className="truncate text-h9 font-semibold">{title}</h2>
          {subtitle && <p className="truncate text-micro text-text-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
