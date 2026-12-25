"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import {
  Call,
  CallRemove,
  Clock,
  ExportIcon,
  Messages2,
  Star1,
  Ticket,
  User,
  UserEdit,
  type AppIcon,
} from "@/components/icons";
import { EmptyLine } from "@/components/shared/empty-state";
import { SectionCard } from "@/components/shared/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useUnits } from "@/hooks/use-units";
import { downloadCsv, toCsv } from "@/lib/csv";
import { daysAgo, formatDate, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  activityGroups,
  type Activity,
  type ActivityGroup,
  type ActivityKind,
  type Agent,
  type AgentReport,
} from "../../lib/types";
import { TimeUseBar } from "./time-use";

const icons: Record<ActivityKind, AppIcon> = {
  onCall: Call,
  missedCall: CallRemove,
  callReviewed: Star1,
  ticketClosed: Ticket,
  ticketCreated: Ticket,
  chatEnded: Messages2,
  chatReplied: Messages2,
  chatTransferred: Messages2,
  backFromBreak: Clock,
  signedIn: User,
  signedOut: User,
  limitChanged: UserEdit,
  skillAdded: UserEdit,
  shiftSet: UserEdit,
  passwordReset: UserEdit,
};

const filters = ["all", ...activityGroups] as const;
/** Days shown before "Load older activity". */
const FIRST_DAYS = 7;

export function ActivityTab({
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
  const t = useTranslations("Agents.activity");
  const all = useTranslations("Agents");
  const locale = useLocale();
  const units = useUnits();
  const [filter, setFilter] = useState<"all" | ActivityGroup>("all");
  const [older, setOlder] = useState(false);

  /** The words of one line: numbers of seconds or minutes become times. */
  const facts = ({ facts: f, subject, channel, by }: Activity) => ({
    ...f,
    subject: subject ?? "",
    skill: subject && all.has(`skillNames.${subject}`) ? all(`skillNames.${subject}`) : "",
    level: f.level ? all(`levels.${f.level}`) : "",
    by: by ?? "",
    channel: channel ? all(`channels.${channel}`) : f.channel ? all(`channels.${f.channel}`) : "",
    ticket: f.name ? all(`activity.subjects.${f.name}`) : "",
    reply: units.seconds(Number(f.reply ?? 0)),
    ring: units.seconds(Number(f.ring ?? 0)),
    time: units.minutes(Number(f.time ?? 0)),
    count: Number(f.count ?? 0),
  });
  const age = (a: Activity) => daysAgo(a.at, new Date(now), timeZone);

  const matching = report.activity.filter((a) => filter === "all" || a.group === filter);
  const shown = older ? matching : matching.filter((a) => age(a) < FIRST_DAYS);
  const days = [...new Set(shown.map(age))];
  const account = report.activity.filter((a) => a.group === "account");

  const exportCsv = () =>
    downloadCsv(
      `activity_${agent.details.ext}.csv`,
      toCsv(
        shown.map((a) => [
          formatDate(a.at, locale, timeZone),
          formatTime(a.at, timeZone),
          t(`kinds.${a.kind}.title`, facts(a)),
          t(`kinds.${a.kind}.detail`, facts(a)),
        ]),
      ),
    );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label={t("filter")} className="flex flex-wrap gap-1">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={f === filter}
              onClick={() => setFilter(f)}
              className={cn(
                "h-9 rounded-xl px-3 text-mini outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                f === filter
                  ? "bg-surface font-medium text-text-strong"
                  : "text-text-muted hover:text-text-strong",
              )}
            >
              {t(`filters.${f}`)}
            </button>
          ))}
        </div>
        <Button
          variant="outline"
          className="h-10 rounded-xl px-4"
          disabled={shown.length === 0}
          onClick={exportCsv}
        >
          <ExportIcon />
          {t("export")}
        </Button>
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-3">
        <SectionCard
          className="lg:col-span-2"
          title={t("title")}
          subtitle={t(older ? "subtitleAll" : "subtitle", { days: FIRST_DAYS })}
        >
          {shown.length === 0 && <EmptyLine>{t("empty")}</EmptyLine>}
          {days.map((day) => (
            <section key={day} className="flex flex-col gap-1">
              <h3 className="text-micro font-medium text-text-muted">
                {day === 0
                  ? t("today")
                  : day === 1
                    ? t("yesterday")
                    : formatDate(shown.find((a) => age(a) === day)!.at, locale, timeZone)}
              </h3>
              <ol>
                {shown
                  .filter((a) => age(a) === day)
                  .map((a) => {
                    const Icon = icons[a.kind];
                    return (
                      <li
                        key={a.id}
                        className="flex items-center gap-3 border-b border-line py-2.5 last:border-b-0"
                      >
                        <time dateTime={a.at} className="w-10 shrink-0 text-micro text-text-muted">
                          {formatTime(a.at, timeZone)}
                        </time>
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-muted text-text-muted">
                          <Icon className="size-4" />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="text-mini font-medium text-text-strong">
                            {t(`kinds.${a.kind}.title`, facts(a))}
                          </span>
                          <span className="text-micro text-text-muted">
                            {t(`kinds.${a.kind}.detail`, facts(a))}
                          </span>
                        </span>
                        <ActivityBadge activity={a} />
                      </li>
                    );
                  })}
              </ol>
            </section>
          ))}
          {!older && matching.length > shown.length && (
            <Button
              variant="outline"
              className="self-center rounded-xl"
              onClick={() => setOlder(true)}
            >
              {t("older")}
            </Button>
          )}
        </SectionCard>
        <div className="flex flex-col gap-5">
          <SectionCard
            title={t("soFar.title")}
            subtitle={t("soFar.subtitle", { time: formatTime(report.today.signedInAt, timeZone) })}
          >
            <TimeUseBar time={report.today.time} />
          </SectionCard>
          <SectionCard title={t("account.title")} subtitle={t("account.subtitle")}>
            {account.length === 0 ? (
              <EmptyLine>{t("account.empty")}</EmptyLine>
            ) : (
              <ul>
                {account.map((a) => (
                  <li
                    key={a.id}
                    className="flex flex-col gap-0.5 border-b border-line py-2.5 last:border-b-0"
                  >
                    <span className="text-mini font-medium text-text-strong">
                      {t(`kinds.${a.kind}.title`, facts(a))}
                    </span>
                    <span className="text-micro text-text-muted">
                      <bdi>{a.by}</bdi> · {formatDate(a.at, locale, timeZone)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  );
}

function ActivityBadge({ activity: a }: { activity: Activity }) {
  const t = useTranslations("Agents.activity.badges");
  const priority = useTranslations("Agents.performance.open.priorities");
  switch (a.kind) {
    case "ticketClosed":
      return <Badge variant="positive">{t("closed")}</Badge>;
    case "ticketCreated":
      return <Badge variant="negative">{priority(String(a.facts.priority))}</Badge>;
    case "missedCall":
      return <Badge variant="negative">{t("missed")}</Badge>;
    case "chatTransferred":
      return <Badge variant="neutral">{t("transferred")}</Badge>;
    case "chatEnded":
      return <Badge variant="positive">{t("csat", { score: a.facts.csat })}</Badge>;
    case "callReviewed":
      return <Badge variant="positive">{t("score", { score: a.facts.score })}</Badge>;
    default:
      return null;
  }
}
