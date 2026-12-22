import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/**
 * A titled card of the home page (Figma "Card / …": radius 32, padding 20, gap 16).
 * `bare` drops the white fill for cards that sit inside a shared white row.
 */
export function HomeCard({
  title,
  subtitle,
  action,
  bare,
  className,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  bare?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "flex min-w-0 flex-col gap-4 rounded-[32px] p-5",
        !bare && "bg-surface",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="truncate text-h9 font-semibold">{title}</h2>
          {subtitle && <p className="truncate text-micro text-text-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/** "Billing →": gradient text link in a card header. The arrow follows the reading direction. */
export function CardLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="shrink-0 rounded-sm text-mini font-medium whitespace-nowrap outline-none hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring/50"
    >
      <span className="text-brand">
        {children} <span className="rtl:hidden">→</span>
        <span className="ltr:hidden">←</span>
      </span>
    </Link>
  );
}

/** Rows divided by hairlines (Figma "hair"). */
export function DividedList({ children, className }: { children: ReactNode; className?: string }) {
  return <ul className={cn("flex flex-col divide-y divide-line", className)}>{children}</ul>;
}
