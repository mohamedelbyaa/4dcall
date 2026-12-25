"use client";

import { useTranslations } from "next-intl";
import {
  Activity,
  Call,
  CallRemove,
  Chart2,
  Clock,
  Hierarchy,
  Like1,
  MagicStar,
  Messages2,
  People,
  Profile2User,
  ShieldTick,
  Star1,
  Ticket,
  TickCircle,
  Timer1,
  Warning2,
  type AppIcon,
} from "@/components/icons";
import { CardLink } from "@/components/shared/card-link";
import { SectionCard } from "@/components/shared/section-card";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useExport } from "../hooks/use-export";
import { useReportWords } from "../hooks/use-report-words";
import { cardCsv } from "../lib/report-csv";
import type { AnalyticsPageData, Metric, Report, ReportCard, ReportTab } from "../lib/types";
import { ReportBody } from "./report-body";

const icons: Record<string, AppIcon> = {
  calls: Call,
  answered: Call,
  answerRate: Chart2,
  conversations: Messages2,
  newConversations: Messages2,
  resolved: TickCircle,
  firstReply: Clock,
  handleTime: Timer1,
  callTime: Timer1,
  wait: Clock,
  resolution: Clock,
  ticketResolution: Clock,
  timeToActive: Clock,
  longestBreach: Clock,
  missed: CallRemove,
  abandonRate: CallRemove,
  channelsLive: Hierarchy,
  identity: Profile2User,
  members: People,
  active: People,
  newContacts: Profile2User,
  becameActive: Activity,
  retained: Profile2User,
  csat: Star1,
  score: Star1,
  promoters: Like1,
  slaMet: ShieldTick,
  breaches: Warning2,
  atRisk: Warning2,
  overdue: Warning2,
  incidents: Warning2,
  riskFlags: Warning2,
  gaps: Warning2,
  ticketsCreated: Ticket,
  ticketsOpen: Ticket,
  ticketsResolved: Ticket,
  topics: MagicStar,
  sentiment: MagicStar,
  autoTagged: MagicStar,
};

/** The numbers at the top of a report. Each says how it is counted (docs/09_metric_definitions.md). */
export function Metrics({ metrics }: { metrics: Metric[] }) {
  const t = useTranslations("Analytics");
  const words = useReportWords();
  return (
    <ul
      data-tour="report-numbers"
      aria-label={t("numbers")}
      className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6"
    >
      {metrics.map((m) => {
        const label = words.metric(m.key);
        const note =
          m.value === null ? { text: t("noData"), tone: "neutral" as const } : words.note(m.note);
        return (
          <StatCard
            key={m.key}
            label={label}
            value={words.value(m.value, m.unit)}
            note={note.text}
            tone={note.tone}
            icon={icons[m.key] ?? Chart2}
            hint={{ label: t("howCounted", { metric: label }), text: t(`metrics.${m.key}.hint`) }}
          />
        );
      })}
    </ul>
  );
}

export function ReportCardView({
  card,
  tab,
  data,
}: {
  card: ReportCard;
  tab: ReportTab;
  data: Pick<AnalyticsPageData, "viewer" | "period">;
}) {
  const t = useTranslations("Analytics");
  const words = useReportWords();
  const save = useExport(data);
  const title = words.card(card.key);
  const subtitle = `cards.${card.key}.subtitle`;
  return (
    <SectionCard
      title={title}
      subtitle={t.has(subtitle) ? t(subtitle, card.values) : undefined}
      action={
        card.link ? (
          <CardLink href={card.link.href}>{t(`links.${card.link.key}`)}</CardLink>
        ) : card.body.type === "table" && card.body.rows.length > 0 ? (
          <Button
            variant="ghost"
            className="h-8 rounded-lg px-2.5 text-mini font-medium"
            aria-label={t("exportCard", { title })}
            onClick={() => save(`${tab}-${card.key}`, { tab }, cardCsv(card.body, words))}
          >
            {t("exportCsv")}
          </Button>
        ) : undefined
      }
    >
      <ReportBody body={card.body} label={title} />
    </SectionCard>
  );
}

const columns: Record<number, string> = { 2: "lg:grid-cols-2", 3: "lg:grid-cols-3" };

/** A report: numbers on top, then rows of cards. */
export function ReportView({
  report,
  tab,
  data,
}: {
  report: Report;
  tab: ReportTab;
  data: Pick<AnalyticsPageData, "viewer" | "period">;
}) {
  return (
    <div className="flex flex-col gap-3">
      <Metrics metrics={report.metrics} />
      {report.rows.map((row) => (
        <div key={row[0].key} className={cn("grid grid-cols-1 gap-3", columns[row.length])}>
          {row.map((card) => (
            <ReportCardView key={card.key} card={card} tab={tab} data={data} />
          ))}
        </div>
      ))}
    </div>
  );
}
