import { useLocale, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { PlanMeters, type PlanUsage } from "@/features/account";
import { formatDate } from "@/lib/format";
import { CardLink, HomeCard } from "./home-card";

/** Plan name, renewal date and one bar per metered allowance (Figma "Card / Plan & usage"). */
export function PlanUsageCard({ plan, className }: { plan: PlanUsage; className?: string }) {
  const t = useTranslations("Home.plan");
  const billing = useTranslations("Billing");
  const locale = useLocale();
  return (
    <HomeCard
      bare
      className={className}
      title={t("title")}
      subtitle={t("renews", { date: formatDate(plan.renewsOn, locale, "UTC") })}
      action={<CardLink href="/billing">{t("billing")}</CardLink>}
    >
      <div className="flex flex-1 flex-col justify-between gap-8 py-6">
        <div className="flex items-center gap-2">
          <p className="font-heading text-h6 text-text-strong">
            {billing(`plans.${plan.plan}.name`)}
          </p>
          {plan.active && <Badge variant="positive">{t("active")}</Badge>}
        </div>
        <PlanMeters meters={plan.meters} />
      </div>
    </HomeCard>
  );
}
