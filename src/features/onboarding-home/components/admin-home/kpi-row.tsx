import { useTranslations } from "next-intl";
import { Call, Message, Profile2User, Shield, Ticket, type AppIcon } from "@/components/icons";
import { formatNumber, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Kpi, KpiKey, Tone } from "../../lib/types";

const icons: Record<KpiKey, AppIcon> = {
  openConversations: Message,
  callsToday: Call,
  slaBreach: Shield,
  agentsOnline: Profile2User,
  openTickets: Ticket,
};

const chip: Record<Tone, string> = {
  positive: "bg-positive-bg text-positive",
  warning: "bg-warning-bg text-warning",
  negative: "bg-negative-bg text-negative",
  neutral: "bg-surface-muted text-text-muted",
};

/** Note values that are percentages ("answer rate 87%"). */
const percentArgs = new Set(["rate", "target"]);

// Good news uses the brand gradient, like the Figma KPI notes.
const note: Record<Tone, string> = {
  positive: "text-brand",
  warning: "text-warning",
  negative: "text-negative",
  neutral: "text-text-muted",
};

/** Five headline numbers (Figma "KPIs"): label, value, icon chip, and one line of context. */
export function KpiRow({ kpis }: { kpis: Kpi[] }) {
  const t = useTranslations("Home.kpi");
  return (
    <ul className="grid grid-cols-2 gap-1.5 md:grid-cols-3 xl:grid-cols-5">
      {kpis.map((k) => {
        const Icon = icons[k.key];
        const values = Object.fromEntries(
          Object.entries(k.note).map(([n, v]) => [
            n,
            typeof v !== "number" ? v : percentArgs.has(n) ? formatPercent(v) : formatNumber(v),
          ]),
        );
        return (
          <li key={k.key} className="flex min-w-0 flex-col gap-1.5 rounded-3xl bg-surface p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-col gap-1.5">
                <p className="truncate font-heading text-mini leading-6 uppercase">
                  {t(`${k.key}.label`)}
                </p>
                <p className="font-heading text-h3 leading-none font-semibold text-text-strong">
                  <bdi>{k.value}</bdi>
                </p>
              </div>
              <span className={cn("shrink-0 rounded-lg p-2", chip[k.tone])}>
                <Icon className="size-4" />
              </span>
            </div>
            <p className="mt-auto truncate text-mini font-semibold">
              <span className={note[k.tone]}>{t(`${k.key}.note`, values)}</span>
            </p>
          </li>
        );
      })}
    </ul>
  );
}
