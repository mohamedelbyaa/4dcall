import { useTranslations } from "next-intl";
import { PageTabs } from "@/components/shared/page-tabs";

const tabs = [
  { key: "profile" },
  { key: "users" },
  { key: "teams" },
  { key: "queues", href: "/organization/queues" },
  { key: "roles" },
  { key: "audit" },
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
