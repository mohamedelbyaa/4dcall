"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import {
  Call,
  Chart2,
  ExportIcon,
  Flash,
  Messages2,
  ShieldTick,
  Star1,
  TickCircle,
} from "@/components/icons";
import { BarList, TimeChart } from "@/components/shared/charts";
import { DataTable } from "@/components/shared/data-table";
import { EmptyLine } from "@/components/shared/empty-state";
import { FactRow } from "@/components/shared/fact-row";
import { SectionCard } from "@/components/shared/section-card";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDirection } from "@/components/ui/direction";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUnits } from "@/hooks/use-units";
import { Link } from "@/i18n/navigation";
import { downloadCsv, toCsv } from "@/lib/csv";
import {
  daysAgo,
  formatDate,
  formatDayRange,
  formatNumber,
  formatPercent,
  intlLocale,
} from "@/lib/format";
import {
  agentChannels,
  periods,
  qaParts,
  type Agent,
  type AgentChannel,
  type AgentReport,
  type ChannelStats,
  type Period,
} from "../../lib/types";
import { ChannelName } from "../agent-status";

const priorityBadge = { high: "negative", medium: "warning", low: "neutral" } as const;
const ALL = "all";
const text = "text-mini text-text-default";

export function PerformanceTab({
  agent,
  report,
  now,
  timeZone,
}: {
  agent: Agent;
  report: AgentReport;
  now: number;
  timeZone: string;
}) {
  const t = useTranslations("Agents.performance");
  const channelName = useTranslations("Agents.channels");
  const locale = useLocale();
  const dir = useDirection();
  const units = useUnits();
  const [period, setPeriod] = useState<Period>("30");
  const [channel, setChannel] = useState<AgentChannel | null>(null);
  const p = report.performance[period];
  const { voice, messaging, tickets, sentiment } = p;

  const calls = p.channels.find((c) => c.channel === "voice")?.handled ?? 0;
  const total = p.total.value;
  const rows = channel ? p.channels.filter((c) => c.channel === channel) : p.channels;
  const date = (iso: string) => formatDate(iso, locale, timeZone);
  const from = new Date(now - (Number(period) - 1) * 86_400_000).toISOString();
  const showVoice = !channel || channel === "voice";
  const showChats = channel !== "voice";
  const pct = formatPercent;
  const shareOf = (part: number, whole: number) => Math.round((part / Math.max(1, whole)) * 100);

  const due = (iso: string) => {
    const hours = Math.round((Date.parse(iso) - now) / 3_600_000);
    if (hours < 0) return t("open.overdue", { days: Math.max(1, Math.round(-hours / 24)) });
    const days = -daysAgo(iso, new Date(now), timeZone);
    if (days === 0) return t("open.hours", { hours });
    if (days === 1) return t("open.tomorrow");
    return new Intl.DateTimeFormat(intlLocale(locale), { weekday: "long", timeZone }).format(
      new Date(iso),
    );
  };

  const exportCsv = () =>
    downloadCsv(
      `agent_${agent.details.ext}_${period}d.csv`,
      toCsv([
        (["channel", "handled", "speed", "handleTime", "fixedFirst", "csat"] as const).map((c) =>
          t(`byChannel.${c}`),
        ),
        ...rows.map((c) =>
          [channelName(c.channel), c.handled, c.speed, c.handleTime, c.fixedFirst, c.csat].map(
            String,
          ),
        ),
      ]),
    );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-mini text-text-muted">
          {t("period", {
            days: Number(period),
            from: date(from),
            to: date(new Date(now).toISOString()),
          })}
        </p>
        <div className="flex flex-wrap gap-2">
          <Select
            value={channel ?? ALL}
            onValueChange={(v) => setChannel(agentChannels.find((c) => c === v) ?? null)}
          >
            <SelectTrigger
              aria-label={t("byChannel.channel")}
              className="h-10! rounded-xl bg-surface"
            >
              <SelectValue>{channel ? channelName(channel) : t("allChannels")}</SelectValue>
            </SelectTrigger>
            <SelectContent dir={dir} position="popper" align="end">
              <SelectItem value={ALL}>{t("allChannels")}</SelectItem>
              {agentChannels.map((c) => (
                <SelectItem key={c} value={c}>
                  {channelName(c)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={period} onValueChange={(v) => setPeriod(v as Period)}>
            <SelectTrigger aria-label={t("periodLabel")} className="h-10! rounded-xl bg-surface">
              <SelectValue>{t("lastDays", { days: Number(period) })}</SelectValue>
            </SelectTrigger>
            <SelectContent dir={dir} position="popper" align="end">
              {periods.map((v) => (
                <SelectItem key={v} value={v}>
                  {t("lastDays", { days: Number(v) })}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" className="h-10 rounded-xl px-4" onClick={exportCsv}>
            <ExportIcon />
            {t("export")}
          </Button>
        </div>
      </div>
      <ul
        className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4"
        aria-label={t("stats.label")}
      >
        <StatCard
          label={t("stats.calls")}
          value={formatNumber(calls)}
          note={t("stats.callsNote", {
            share: pct(shareOf(voice.answered, voice.offered)),
            time: units.seconds(p.channels[0].speed),
          })}
          tone="neutral"
          icon={Call}
        />
        <StatCard
          label={t("stats.chats")}
          value={formatNumber(messaging.handled.value)}
          note={t("stats.chatsNote", { count: agentChannels.length - 1 })}
          tone="neutral"
          icon={Messages2}
        />
        <StatCard
          label={t("stats.all")}
          value={formatNumber(total)}
          note={units.change(p.total.change, pct(p.total.change))}
          tone="positive"
          icon={Chart2}
        />
        <StatCard
          label={t("stats.tickets")}
          value={formatNumber(p.ticketsClosed.value)}
          note={units.change(p.ticketsClosed.change, formatNumber(p.ticketsClosed.change))}
          tone="positive"
          icon={TickCircle}
        />
        <StatCard
          label={t("stats.fixedFirst")}
          value={pct(p.fixedFirst.value)}
          note={units.change(p.fixedFirst.change, units.points(p.fixedFirst.change))}
          tone="positive"
          icon={Flash}
        />
        <StatCard
          label={t("stats.csat")}
          value={p.csat.toFixed(1)}
          note={t("stats.teamAverage", { value: p.teamCsat.toFixed(1) })}
          tone={p.csat >= p.teamCsat ? "positive" : "warning"}
          icon={Star1}
        />
        <StatCard
          label={t("stats.qa")}
          value={formatNumber(p.qa.score)}
          note={t("stats.reviews", { count: p.qa.reviews })}
          tone="neutral"
          icon={ShieldTick}
        />
      </ul>
      <SectionCard title={t("byChannel.title")} subtitle={t("byChannel.subtitle")}>
        <DataTable<ChannelStats>
          label={t("byChannel.title")}
          rows={rows}
          rowKey={(c) => c.channel}
          columns={[
            {
              key: "channel",
              header: t("byChannel.channel"),
              className: "text-mini font-medium text-text-strong",
              cell: (c) => <ChannelName channel={c.channel} />,
            },
            {
              key: "handled",
              header: t("byChannel.handled"),
              className: `${text} text-end`,
              cell: (c) => formatNumber(c.handled),
            },
            {
              key: "share",
              header: t("byChannel.share"),
              className: "w-1/4 min-w-40",
              cell: (c) => (
                <span className="flex items-center gap-2 text-mini">
                  <Progress value={shareOf(c.handled, total)} className="h-1.5" aria-hidden />
                  <bdi className="w-9 text-end">{pct(shareOf(c.handled, total))}</bdi>
                </span>
              ),
            },
            {
              key: "speed",
              header: t("byChannel.speed"),
              className: text,
              cell: (c) =>
                t(c.channel === "voice" ? "byChannel.answeredIn" : "byChannel.repliedIn", {
                  time: units.seconds(c.speed),
                }),
            },
            {
              key: "handleTime",
              header: t("byChannel.handleTime"),
              className: `${text} text-end`,
              cell: (c) => <bdi>{units.seconds(c.handleTime)}</bdi>,
            },
            {
              key: "fixedFirst",
              header: t("byChannel.fixedFirst"),
              className: `${text} text-end`,
              cell: (c) => pct(c.fixedFirst),
            },
            {
              key: "csat",
              header: t("byChannel.csat"),
              className: `${text} text-end`,
              cell: (c) => c.csat.toFixed(1),
            },
          ]}
        />
      </SectionCard>
      <div className={showVoice && showChats ? "grid gap-5 lg:grid-cols-2" : "grid gap-5"}>
        {showVoice && (
          <SectionCard title={t("voice.title")} subtitle={t("voice.subtitle")}>
            <dl>
              <Fact
                label={t("voice.answered")}
                value={t("voice.answeredValue", {
                  answered: formatNumber(voice.answered),
                  offered: formatNumber(voice.offered),
                })}
                note={pct(shareOf(voice.answered, voice.offered))}
              />
              <Fact
                label={t("voice.missed")}
                value={formatNumber(voice.missed.value)}
                note={units.change(
                  voice.missed.change,
                  formatNumber(Math.abs(voice.missed.change)),
                )}
              />
              <Fact
                label={t("voice.outbound")}
                value={formatNumber(voice.outbound)}
                note={t("voice.outboundNote")}
              />
              <Fact label={t("voice.talkTime")} value={units.seconds(voice.talkTime)} />
              <Fact
                label={t("voice.holdTime")}
                value={units.seconds(voice.holdTime.value)}
                note={units.change(
                  voice.holdTime.change,
                  units.seconds(Math.abs(voice.holdTime.change)),
                )}
              />
              <Fact label={t("voice.wrapUp")} value={units.seconds(voice.wrapUp)} />
              <Fact
                label={t("voice.transfers")}
                value={formatNumber(voice.transfers)}
                note={t("voice.ofCalls", { share: pct(shareOf(voice.transfers, calls)) })}
              />
            </dl>
          </SectionCard>
        )}
        {showChats && (
          <SectionCard title={t("messaging.title")} subtitle={t("messaging.subtitle")}>
            <dl>
              <Fact
                label={t("messaging.handled")}
                value={formatNumber(messaging.handled.value)}
                note={units.change(messaging.handled.change, pct(messaging.handled.change))}
              />
              <Fact
                label={t("messaging.atOnce")}
                value={messaging.atOnce.toFixed(1)}
                note={t("messaging.limit", { count: agent.details.routing.maxChats })}
              />
              <Fact label={t("messaging.sent")} value={formatNumber(messaging.sent)} />
              <Fact
                label={t("messaging.templates")}
                value={formatNumber(messaging.templates)}
                note={t("messaging.templatesNote")}
              />
              <Fact label={t("messaging.stopped")} value={pct(messaging.stopped)} />
              <Fact
                label={t("messaging.reopened")}
                value={pct(messaging.reopened.value)}
                note={units.change(
                  messaging.reopened.change,
                  units.points(messaging.reopened.change),
                )}
              />
              <Fact label={t("messaging.firstReply")} value={units.seconds(messaging.firstReply)} />
            </dl>
          </SectionCard>
        )}
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        <SectionCard
          className="lg:col-span-2"
          title={t("tickets.title")}
          subtitle={t("tickets.subtitle")}
        >
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Tile label={t("tickets.created")} value={formatNumber(tickets.created)} />
            <Tile label={t("tickets.closed")} value={formatNumber(p.ticketsClosed.value)} />
            <Tile label={t("tickets.reopened")} value={formatNumber(tickets.reopened)} />
            <Tile
              label={t("tickets.overdue")}
              value={formatNumber(tickets.overdue)}
              negative={tickets.overdue > 0}
            />
            <Tile label={t("tickets.timeToClose")} value={units.minutes(tickets.timeToClose)} />
            <Tile label={t("tickets.withinSla")} value={pct(tickets.withinSla)} />
          </dl>
          <TimeChart
            kind="columns"
            label={t("tickets.chart")}
            className="h-40"
            series={[
              { key: "closed", label: t("tickets.closed"), color: 1 },
              { key: "created", label: t("tickets.created"), color: "context" },
            ]}
            points={tickets.weeks.map((w) => ({
              label: formatDayRange(w.from, w.to, locale),
              values: { closed: w.closed, created: w.created },
            }))}
          />
        </SectionCard>
        <SectionCard title={t("open.title")} subtitle={t("open.subtitle")}>
          {report.openTickets.length === 0 ? (
            <EmptyLine>{t("open.empty")}</EmptyLine>
          ) : (
            <ul>
              {report.openTickets.map((ticket) => (
                <li
                  key={ticket.number}
                  className="flex items-center gap-3 border-b border-line py-2.5 last:border-b-0"
                >
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate text-mini font-medium text-text-strong">
                      {t(`open.subjects.${ticket.subject}`)}
                    </span>
                    <span className="text-micro text-text-muted">
                      <bdi>{ticket.number}</bdi> · {due(ticket.due)}
                    </span>
                  </span>
                  <Badge variant={priorityBadge[ticket.priority]}>
                    {t(`open.priorities.${ticket.priority}`)}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
          <Button asChild variant="outline" className="mt-auto rounded-xl">
            <Link href="/tickets">{t("open.viewAll")}</Link>
          </Button>
        </SectionCard>
        <SectionCard
          className="lg:col-span-2"
          title={t("quality.title")}
          subtitle={t("quality.subtitle", { count: p.qa.reviews })}
        >
          <BarList
            max={100}
            labelClassName="w-44"
            rows={qaParts.map((part) => ({
              key: part,
              label: t(`quality.parts.${part}`),
              value: p.qa.parts[part],
              display: formatNumber(p.qa.parts[part]),
              color: p.qa.parts[part] < 90 ? 3 : 1,
            }))}
          />
          <p className="text-micro text-text-muted">{t("quality.note")}</p>
        </SectionCard>
        <SectionCard title={t("sentiment.title")} subtitle={t("sentiment.subtitle")}>
          <dl>
            <Fact
              label={t("sentiment.score")}
              value={t("sentiment.scoreValue", { score: sentiment.score.value.toFixed(1) })}
              note={units.change(sentiment.score.change, sentiment.score.change.toFixed(1))}
            />
            <Fact
              label={t("sentiment.positive")}
              value={pct(sentiment.positive.value)}
              note={units.change(
                sentiment.positive.change,
                units.points(sentiment.positive.change),
              )}
            />
            <Fact label={t("sentiment.neutral")} value={pct(sentiment.neutral)} />
            <Fact
              label={t("sentiment.negative")}
              value={pct(sentiment.negative.value)}
              note={units.change(
                sentiment.negative.change,
                units.points(Math.abs(sentiment.negative.change)),
              )}
            />
          </dl>
        </SectionCard>
      </div>
    </div>
  );
}

function Fact({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <FactRow label={label}>
      <bdi>{value}</bdi>
      {note && <span className="block text-micro font-normal text-text-muted">{note}</span>}
    </FactRow>
  );
}

function Tile({ label, value, negative }: { label: string; value: string; negative?: boolean }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-line p-3">
      <dt className="text-micro text-text-muted">{label}</dt>
      <dd
        className={
          negative
            ? "text-h9 font-semibold text-negative"
            : "text-h9 font-semibold text-text-strong"
        }
      >
        <bdi>{value}</bdi>
      </dd>
    </div>
  );
}
