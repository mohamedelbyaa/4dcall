import { useTranslations } from "next-intl";
import { PageTabs } from "@/components/shared/page-tabs";

const tabs = [
  { key: "profile", href: "/organization/profile" },
  { key: "users", href: "/organization/users" },
  { key: "teams", href: "/organization/teams" },
  { key: "queues", href: "/organization/queues" },
  { key: "roles", href: "/organization/roles" },
  { key: "audit", href: "/organization/audit" },
  { key: "sla" },
] as const;

/** Pages of Organization (Figma 627:52463). */
export function OrganizationTabs({ active }: { active: (typeof tabs)[number]["key"] }) {
  const t = useTranslations("Organization");
  const common = useTranslations("Common");
  return (
    <PageTabs
      label={t("tabsLabel")}
      active={active}
      soonLabel={common("soon")}
      tabs={tabs.map((tab) => ({ ...tab, label: t(`tabs.${tab.key}`) }))}
    />
  );
}
