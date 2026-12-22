import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** href missing = the page is not built yet. */
const tabs: { key: OrganizationTab; href?: string }[] = [
  { key: "profile" },
  { key: "users" },
  { key: "teams" },
  { key: "queues", href: "/organization/queues" },
  { key: "roles" },
  { key: "audit" },
  { key: "sla" },
];

type OrganizationTab = "profile" | "users" | "teams" | "queues" | "roles" | "audit" | "sla";

/** Pages of Organization (Figma 627:52463). */
export function OrganizationTabs({ active }: { active: OrganizationTab }) {
  const t = useTranslations("Organization");
  const common = useTranslations("Common");
  const tab = "flex h-10 items-center rounded-xl px-4 text-sm";
  return (
    <nav aria-label={t("tabsLabel")}>
      <ul className="flex flex-wrap gap-1">
        {tabs.map(({ key, href }) => (
          <li key={key}>
            {href ? (
              <Link
                href={href}
                aria-current={key === active ? "page" : undefined}
                className={cn(
                  tab,
                  "outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                  key === active ? "bg-surface text-text-strong" : "text-text-muted",
                )}
              >
                {t(`tabs.${key}`)}
              </Link>
            ) : (
              <span
                title={common("soon")}
                className={cn(tab, "cursor-not-allowed text-text-subtle")}
              >
                {t(`tabs.${key}`)} <span className="sr-only">({common("soon")})</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
