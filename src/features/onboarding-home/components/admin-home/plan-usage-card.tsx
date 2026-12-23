import { useLocale, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { formatDate, formatNumber } from "@/lib/format";
import type { PlanUsage } from "../../lib/types";
import { CardLink, HomeCard } from "./home-card";

/** Plan name, renewal date and one bar per metered allowance (Figma "Card / Plan & usage"). */
export function PlanUsageCard({
  plan,
  timeZone,
  className,
}: {
  plan: PlanUsage;
  timeZone: string;
  className?: string;
}) {
  const t = useTranslations("Home.plan");
  const locale = useLocale();
  return (
    <HomeCard
      bare
      className={className}
      title={t("title")}
      subtitle={t("renews", { date: formatDate(plan.renewsOn, locale, timeZone) })}
      action={<CardLink href="/billing">{t("billing")}</CardLink>}
    >
      <div className="flex flex-1 flex-col justify-between gap-8 py-6">
        <div className="flex items-center gap-2">
          <p className="font-heading text-h6 text-text-strong">{plan.plan}</p>
          {plan.active && <Badge variant="positive">{t("active")}</Badge>}
        </div>
        <ul className="flex flex-col gap-3">
          {plan.meters.map((m) => {
            const label = t(`meters.${m.key}`);
            const usage = t("usage", { used: formatNumber(m.used), limit: formatNumber(m.limit) });
            return (
              <li key={m.key} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate text-mini text-text-strong">{label}</span>
                  <span className="shrink-0 text-micro text-text-muted">{usage}</span>
                </div>
                <Progress
                  value={Math.min(100, (m.used / m.limit) * 100)}
                  aria-label={`${label}: ${usage}`}
                />
              </li>
            );
          })}
        </ul>
      </div>
    </HomeCard>
  );
}
