import { useTranslations } from "next-intl";
import { Call, Message, Profile2User, Shield, Ticket, type AppIcon } from "@/components/icons";
import { StatCard } from "@/components/shared/stat-card";
import { formatNumber, formatPercent } from "@/lib/format";
import type { Kpi, KpiKey } from "../../lib/types";

const icons: Record<KpiKey, AppIcon> = {
  openConversations: Message,
  callsToday: Call,
  slaBreach: Shield,
  agentsOnline: Profile2User,
  openTickets: Ticket,
};

/** Note values that are percentages ("answer rate 87%"). */
const percentArgs = new Set(["rate", "target"]);

/** Five headline numbers (Figma "KPIs"): label, value, icon chip, and one line of context. */
export function KpiRow({ kpis }: { kpis: Kpi[] }) {
  const t = useTranslations("Home.kpi");
  return (
    <ul className="grid grid-cols-2 gap-1.5 md:grid-cols-3 xl:grid-cols-5">
      {kpis.map((k) => {
        const values = Object.fromEntries(
          Object.entries(k.note).map(([n, v]) => [
            n,
            typeof v !== "number" ? v : percentArgs.has(n) ? formatPercent(v) : formatNumber(v),
          ]),
        );
        return (
          <StatCard
            key={k.key}
            label={t(`${k.key}.label`)}
            value={k.value}
            note={t(`${k.key}.note`, values)}
            tone={k.tone}
            icon={icons[k.key]}
          />
        );
      })}
    </ul>
  );
}
