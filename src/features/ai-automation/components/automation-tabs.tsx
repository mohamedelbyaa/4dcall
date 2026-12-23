import { useTranslations } from "next-intl";
import { Flash, Hierarchy, MessageProgramming, Routing2 } from "@/components/icons";
import { PageTabs } from "@/components/shared/page-tabs";

const tabs = [
  { key: "automations", icon: Routing2 },
  { key: "macros", icon: Flash },
  { key: "chatbots", icon: MessageProgramming },
  { key: "callFlows", href: "/automation", icon: Hierarchy },
] as const;

/** Pages of AI automation. Call flows itself belongs to voice-telephony (MOD-03). */
export function AutomationTabs({ active }: { active: (typeof tabs)[number]["key"] }) {
  const t = useTranslations("Automation");
  return (
    <PageTabs
      variant="bar"
      label={t("tabsLabel")}
      active={active}
      soonLabel={t("soon")}
      tabs={tabs.map((tab) => ({ ...tab, label: t(`tabs.${tab.key}`) }))}
    />
  );
}
