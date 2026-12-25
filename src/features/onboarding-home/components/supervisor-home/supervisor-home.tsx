"use client";

import { useTranslations } from "next-intl";
import { CallRemove, Message, People, Shield, User } from "@/components/icons";
import { CardLink } from "@/components/shared/card-link";
import { TimeChart } from "@/components/shared/charts";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { SoonButton } from "@/components/shared/soon-button";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import {
  LiveAgents,
  LiveQueues,
  presence,
  queueTotals,
  RiskTable,
  useLive,
  type LoadedLive,
} from "@/features/supervisor-quality";
import { Link } from "@/i18n/navigation";
import { formatDuration, formatNumber, formatPercent } from "@/lib/format";

const action = "h-10 rounded-xl px-4";

/** 2.2 Supervisor home (Figma 628:67992): the own team, right now. */
export function SupervisorHome({ data }: { data: LoadedLive }) {
  const t = useTranslations("Home.supervisor");
  const live = useTranslations("Live");
  const common = useTranslations("Common");
  const { now, agents, queues } = useLive(data);
  const totals = queueTotals(queues, data.answered);
  const team = presence(agents);
  const level = totals.serviceLevel === null ? null : Math.round(totals.serviceLevel);
  const target = totals.target ?? 0;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("title", { team: data.viewer.team ?? "" })}
        subtitle={t("subtitle", { timeZone: data.timeZone })}
        actions={
          <>
            <Button asChild variant="outline" className={action}>
              <Link href="/live">{t("wallboard")}</Link>
            </Button>
            <SoonButton className={action} soonLabel={common("soon")}>
              {t("analytics")}
            </SoonButton>
          </>
        }
      />
      <ul
        className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-5"
        aria-label={t("numbers")}
      >
        <StatCard
          label={live("stats.waiting")}
          value={formatNumber(totals.waiting)}
          note={
            totals.waiting
              ? live("stats.longest", { time: formatDuration(totals.longest) })
              : live("stats.nobody")
          }
          tone={totals.waiting ? "warning" : "positive"}
          icon={People}
        />
        <StatCard
          label={live("stats.level")}
          value={level === null ? "—" : formatPercent(level)}
          note={live("stats.target", { target: formatPercent(target) })}
          tone={level !== null && level >= target ? "positive" : "warning"}
          icon={Shield}
        />
        <StatCard
          label={t("available")}
          value={`${team.available}/${team.online}`}
          note={t("availableNote", { calls: team.onCall, breaks: team.onBreak })}
          tone={team.available ? "positive" : "negative"}
          icon={User}
        />
        <StatCard
          label={t("unanswered")}
          value={formatNumber(data.unanswered)}
          note={t("unansweredNote", { count: data.atRisk.length })}
          tone={data.atRisk.length ? "warning" : "positive"}
          icon={Message}
        />
        <StatCard
          label={live("stats.abandoned")}
          value={formatNumber(totals.abandoned)}
          note={live("stats.abandonRate", {
            rate: formatPercent(Math.round((totals.abandonRate ?? 0) * 10) / 10),
          })}
          tone={(totals.abandonRate ?? 0) > 5 ? "negative" : "neutral"}
          icon={CallRemove}
        />
      </ul>
      <div className="grid gap-3 lg:grid-cols-3">
        <SectionCard
          className="lg:col-span-2"
          title={t("queues")}
          subtitle={live("queues.subtitle")}
          action={<CardLink href="/live/calls">{live("queues.link")}</CardLink>}
        >
          <LiveQueues queues={queues} agents={agents} />
        </SectionCard>
        <SectionCard
          title={live("agents.title")}
          subtitle={live("agents.subtitle", { online: team.online, available: team.available })}
          action={<CardLink href="/agents/live">{live("agents.link")}</CardLink>}
        >
          <LiveAgents agents={agents} max={5} />
        </SectionCard>
        <div className="grid gap-3 lg:col-span-3 lg:grid-cols-2">
          <SectionCard
            title={live("risk.title")}
            subtitle={live("risk.subtitle")}
            action={<CardLink href="/chat">{live("risk.link")}</CardLink>}
          >
            <RiskTable rows={data.atRisk} now={now} />
          </SectionCard>
          <SectionCard title={t("hours.title")} subtitle={t("hours.subtitle")}>
            <TimeChart
              kind="lines"
              label={t("hours.title")}
              series={[
                { key: "inbound", label: t("hours.inbound"), color: 2 },
                { key: "answered", label: t("hours.answered"), color: 1 },
              ]}
              points={data.hours.map((h) => ({
                label: `${String(h.hour).padStart(2, "0")}:00`,
                values: { inbound: h.inbound, answered: h.answered },
              }))}
              format={formatNumber}
            />
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
