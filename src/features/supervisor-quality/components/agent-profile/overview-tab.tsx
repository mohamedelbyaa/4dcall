"use client";

import { useLocale, useTranslations } from "next-intl";
import { Activity, Call, Chart2, Messages2, Star1, TickCircle } from "@/components/icons";
import { BarList, TimeChart } from "@/components/shared/charts";
import { DataTable } from "@/components/shared/data-table";
import { SectionCard } from "@/components/shared/section-card";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { useUnits } from "@/hooks/use-units";
import { formatNumber, formatPercent, intlLocale } from "@/lib/format";
import { agentChannels, type AgentReport, type Topic } from "../../lib/types";
import { ChannelName } from "../agent-status";
import { TimeUseBar } from "./time-use";

const trendBadge = { rising: "warning", steady: "neutral", falling: "positive" } as const;

export function OverviewTab({ report, timeZone }: { report: AgentReport; timeZone: string }) {
  const t = useTranslations("Agents.overview");
  const locale = useLocale();
  const units = useUnits();
  const { today } = report;
  const calls = today.answered + today.missed;
  const handled = agentChannels.reduce((sum, c) => sum + today.channels[c], 0);
  const weekday = new Intl.DateTimeFormat(intlLocale(locale), { weekday: "short", timeZone });
  const text = "text-mini text-text-default";

  return (
    <div className="flex flex-col gap-5">
      <ul
        className="grid grid-cols-2 gap-3 lg:grid-cols-3 2xl:grid-cols-6"
        aria-label={t("stats.label")}
      >
        <StatCard
          label={t("stats.calls")}
          value={formatNumber(calls)}
          note={t("stats.callsNote", { answered: today.answered, missed: today.missed })}
          tone={today.missed ? "warning" : "positive"}
          icon={Call}
        />
        <StatCard
          label={t("stats.chats")}
          value={formatNumber(handled - today.channels.voice)}
          note={t("stats.chatsNote", { time: units.seconds(today.firstReply) })}
          tone="neutral"
          icon={Messages2}
        />
        <StatCard
          label={t("stats.all")}
          value={formatNumber(handled)}
          note={t("stats.allNote", {
            count: agentChannels.filter((c) => today.channels[c] > 0).length,
          })}
          tone="neutral"
          icon={Chart2}
        />
        <StatCard
          label={t("stats.tickets")}
          value={formatNumber(today.ticketsClosed)}
          note={t("stats.ticketsNote", { count: report.openTickets.length })}
          tone="neutral"
          icon={TickCircle}
        />
        <StatCard
          label={t("stats.csat")}
          value={today.csat7.value.toFixed(1)}
          note={units.change(today.csat7.change, today.csat7.change.toFixed(1))}
          tone="positive"
          icon={Star1}
        />
        <StatCard
          label={t("stats.sla")}
          value={formatPercent(today.sla.value)}
          note={units.change(today.sla.change, units.points(today.sla.change))}
          tone="positive"
          icon={Activity}
        />
      </ul>
      <div className="grid gap-5 lg:grid-cols-2">
        <SectionCard title={t("volume.title")} subtitle={t("volume.subtitle")}>
          <TimeChart
            kind="columns"
            label={t("volume.title")}
            series={[{ key: "count", label: t("volume.series"), color: 1 }]}
            points={report.week.map((d) => ({
              label: weekday.format(new Date(`${d.date}T12:00:00Z`)),
              values: { count: d.count },
            }))}
          />
        </SectionCard>
        <SectionCard title={t("csat.title")} subtitle={t("csat.subtitle")}>
          <TimeChart
            kind="lines"
            label={t("csat.title")}
            domain={[3, 5]}
            format={(n) => n.toFixed(1)}
            className="h-44"
            series={[
              { key: "agent", label: t("csat.agent"), color: 1 },
              { key: "team", label: t("csat.team"), color: "context" },
            ]}
            points={report.csatTrend.map((values, i, list) => {
              const ago = list.length - 1 - i;
              return {
                label: ago === 0 ? t("csat.now") : t("csat.daysAgo", { days: ago * 5 }),
                values,
              };
            })}
          />
        </SectionCard>
        <SectionCard title={t("time.title")} subtitle={t("time.subtitle")}>
          <TimeUseBar time={today.time} />
        </SectionCard>
        <SectionCard
          title={t("channels.title")}
          subtitle={t("channels.subtitle", { count: handled })}
        >
          <BarList
            labelClassName="w-32"
            rows={agentChannels.map((channel) => ({
              key: channel,
              label: <ChannelName channel={channel} />,
              value: today.channels[channel],
              display: formatNumber(today.channels[channel]),
            }))}
          />
        </SectionCard>
      </div>
      <SectionCard title={t("topics.title")} subtitle={t("topics.subtitle")}>
        <DataTable<Topic>
          label={t("topics.title")}
          rows={report.topics}
          rowKey={(r) => r.name}
          columns={[
            {
              key: "name",
              header: t("topics.name"),
              className: "w-full text-mini font-medium text-text-strong",
              cell: (r) => t(`topics.names.${r.name}`),
            },
            {
              key: "count",
              header: t("topics.count"),
              className: `${text} text-end`,
              cell: (r) => formatNumber(r.count),
            },
            {
              key: "csat",
              header: t("topics.csat"),
              className: `${text} text-end`,
              cell: (r) => r.csat.toFixed(1),
            },
            {
              key: "time",
              header: t("topics.time"),
              className: `${text} text-end`,
              cell: (r) => <bdi>{units.seconds(r.handleTime)}</bdi>,
            },
            {
              key: "trend",
              header: t("topics.trend"),
              cell: (r) => (
                <Badge variant={trendBadge[r.trend]}>{t(`topics.trends.${r.trend}`)}</Badge>
              ),
            },
          ]}
        />
      </SectionCard>
    </div>
  );
}
