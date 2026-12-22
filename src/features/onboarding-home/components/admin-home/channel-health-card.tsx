import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { formatNumber, formatPercent } from "@/lib/format";
import { formatPhone } from "@/lib/phone";
import { cn } from "@/lib/utils";
import type { ChannelHealth, ChannelState } from "../../lib/types";
import { CardLink, DividedList, HomeCard } from "./home-card";

const dot: Record<ChannelState, string> = {
  healthy: "bg-call-accept",
  expiring: "bg-warning",
  reconnect: "bg-negative-line",
  notConnected: "bg-text-subtle",
};

const badge = {
  healthy: "positive",
  expiring: "warning",
  reconnect: "negative",
  notConnected: "neutral",
} as const satisfies Record<ChannelState, string>;

/** One row per channel with its connection state (Figma "Card / Channel health"). */
export function ChannelHealthCard({ channels }: { channels: ChannelHealth[] }) {
  const t = useTranslations("Home.channels");
  return (
    <HomeCard
      title={t("title")}
      subtitle={t("subtitle")}
      action={<CardLink href="/channels">{t("link")}</CardLink>}
    >
      <DividedList>
        {channels.map((c) => {
          const values: Record<string, string | number> = { ...c.detail };
          if (typeof c.detail.count === "number") values.countText = formatNumber(c.detail.count);
          if (typeof c.detail.days === "number") values.daysText = formatNumber(c.detail.days);
          if (typeof c.detail.uptime === "number") values.uptime = formatPercent(c.detail.uptime);
          return (
            <li key={c.kind} className="flex items-center gap-2.5 py-2.5">
              <span className={cn("size-2 shrink-0 rounded-full", dot[c.state])} />
              <div className="flex min-w-0 flex-1 flex-col gap-px">
                <span className="truncate text-mini font-medium text-text-strong">
                  {t(`names.${c.kind}`)}
                  {c.number && (
                    <>
                      {" · "}
                      <bdi>{formatPhone(c.number)}</bdi>
                    </>
                  )}
                </span>
                <span className="truncate text-micro text-text-muted">
                  {t(`details.${c.detailKey}`, values)}
                </span>
              </div>
              <Badge variant={badge[c.state]}>{t(`state.${c.state}`)}</Badge>
            </li>
          );
        })}
      </DividedList>
    </HomeCard>
  );
}
