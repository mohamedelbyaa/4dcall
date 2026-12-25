import { useTranslations } from "next-intl";
import { PageTabs } from "@/components/shared/page-tabs";

const tabs = [
  { key: "all", href: "/agents" },
  { key: "live", href: "/agents/live" },
  { key: "compare" },
] satisfies {
  key: string;
  href?: string;
}[];

export function AgentsTabs({ active }: { active: "all" | "live" }) {
  const t = useTranslations("Agents.tabs");
  const common = useTranslations("Common");
  return (
    <PageTabs
      label={t("label")}
      soonLabel={common("soon")}
      active={active}
      tabs={tabs.map((tab) => ({ ...tab, label: t(tab.key) }))}
    />
  );
}
