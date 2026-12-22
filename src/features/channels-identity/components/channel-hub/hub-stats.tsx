import { useTranslations } from "next-intl";
import { Electricity, Message, Profile2User, Shield } from "@/components/icons";
import { StatCard } from "@/components/shared/stat-card";
import { formatNumber, formatPercent } from "@/lib/format";
import type { ChannelStats } from "../../lib/types";

/** Four headline numbers of the hub (Figma "KPIs" 627:46197). */
export function HubStats({
  stats: { interactionsToday, identityCoverage, incidents },
  live,
  total,
}: {
  stats: ChannelStats;
  live: number;
  total: number;
}) {
  const t = useTranslations("Channels");
  const { last } = incidents;
  return (
    <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <StatCard
        label={t("stats.live")}
        value={formatNumber(live)}
        note={t("stats.liveNote", { total: formatNumber(total) })}
        tone="positive"
        icon={Electricity}
      />
      <StatCard
        label={t("stats.interactions")}
        value={formatNumber(interactionsToday)}
        note={t("stats.interactionsNote")}
        tone="positive"
        icon={Message}
      />
      <StatCard
        label={t("stats.coverage")}
        value={formatPercent(identityCoverage)}
        note={t(identityCoverage < 100 ? "stats.coverageNote" : "stats.coverageFull")}
        tone={identityCoverage < 100 ? "warning" : "positive"}
        icon={Profile2User}
      />
      <StatCard
        label={t("stats.incidents")}
        value={formatNumber(incidents.count)}
        note={
          last
            ? t("stats.incidentsNote", {
                channel: t(`names.${last.kind}`),
                days: last.daysAgo,
                daysText: formatNumber(last.daysAgo),
              })
            : t("stats.noIncidents")
        }
        tone={incidents.count > 0 ? "warning" : "positive"}
        icon={Shield}
      />
    </ul>
  );
}
