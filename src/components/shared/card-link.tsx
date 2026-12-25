import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";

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
