import type { AppIcon } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export interface PageTab {
  key: string;
  label: string;
  /** Missing = the page is not built yet. */
  href?: string;
  /** In the bar only. */
  icon?: AppIcon;
}

/** Row of PageTabs, and of rows that look like it (steps, a filter under the title): 40 under the title, 32 above the content. */
export const pageTabRow = "mt-2 mb-3 flex flex-wrap";

/** One tab of that row (Figma 2636:52547). */
export function pageTab(current: boolean) {
  return cn(
    "flex h-12 items-center gap-1.5 rounded-2xl px-4 text-body-sm font-light outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
    current ? "bg-tab-active text-text-strong dark:text-white" : "text-text-muted",
  );
}

/** Links between the pages of one area (Figma 627:52463), or the same as one bar with icons. */
export function PageTabs({
  label,
  tabs,
  active,
  soonLabel,
  variant = "plain",
  dense = false,
}: {
  label: string;
  tabs: PageTab[];
  active: string;
  soonLabel: string;
  variant?: "plain" | "bar";
  /** For a long row, as in analytics (Figma 628:47007): less space inside each tab, so it stays on one line. */
  dense?: boolean;
}) {
  const bar = variant === "bar";
  const tab = (current: boolean) =>
    bar
      ? "flex h-10 items-center gap-2 rounded-xl px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 max-sm:px-3"
      : cn(pageTab(current), dense && "px-2 min-[1360px]:px-3");
  return (
    <nav aria-label={label}>
      <ul
        className={cn(
          pageTabRow,
          bar &&
            "gap-1 rounded-2xl border border-line bg-surface p-1 shadow-[0_2px_8px_rgb(15_23_42/0.06)] max-sm:flex-col sm:w-fit",
        )}
      >
        {tabs.map(({ key, label: name, href, icon: Icon }) => {
          const current = key === active;
          const content = (
            <>
              {bar && Icon && <Icon className="size-4 shrink-0" />}
              {name}
            </>
          );
          return (
            <li key={key}>
              {href ? (
                <Link
                  href={href}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    tab(current),
                    !current && "text-text-muted hover:text-text-strong",
                    current &&
                      bar &&
                      "bg-(--strong-bg) bg-(image:--strong-image) font-medium text-(--strong-fg)",
                  )}
                >
                  {content}
                </Link>
              ) : bar ? (
                <span className={cn(tab(false), "cursor-not-allowed text-text-muted")}>
                  {content}
                  <Badge variant="neutral" className="max-sm:ms-auto">
                    {soonLabel}
                  </Badge>
                </span>
              ) : (
                <span
                  title={soonLabel}
                  className={cn(tab(false), "cursor-not-allowed text-text-subtle")}
                >
                  {content} <span className="sr-only">({soonLabel})</span>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
