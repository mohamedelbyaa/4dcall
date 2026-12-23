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

/** Links between the pages of one area (Figma 627:52463), or the same as one bar with icons. */
export function PageTabs({
  label,
  tabs,
  active,
  soonLabel,
  variant = "plain",
}: {
  label: string;
  tabs: PageTab[];
  active: string;
  soonLabel: string;
  variant?: "plain" | "bar";
}) {
  const bar = variant === "bar";
  const tab = cn("flex h-10 items-center rounded-xl px-4 text-sm", bar && "gap-2 max-sm:px-3");
  return (
    <nav aria-label={label}>
      <ul
        className={cn(
          "flex flex-wrap gap-1",
          bar &&
            "rounded-2xl border border-line bg-surface p-1 shadow-[0_2px_8px_rgb(15_23_42/0.06)] max-sm:flex-col sm:w-fit",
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
                    tab,
                    "outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                    !current && "text-text-muted hover:text-text-strong",
                    current &&
                      (bar
                        ? "bg-(--strong-bg) bg-(image:--strong-image) font-medium text-(--strong-fg)"
                        : "bg-surface text-text-strong"),
                  )}
                >
                  {content}
                </Link>
              ) : bar ? (
                <span className={cn(tab, "cursor-not-allowed text-text-muted")}>
                  {content}
                  <Badge variant="neutral" className="max-sm:ms-auto">
                    {soonLabel}
                  </Badge>
                </span>
              ) : (
                <span title={soonLabel} className={cn(tab, "cursor-not-allowed text-text-subtle")}>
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
