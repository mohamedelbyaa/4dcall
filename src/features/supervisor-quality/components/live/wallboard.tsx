"use client";

import { useTranslations } from "next-intl";
import { parseAsString, useQueryState } from "nuqs";
import { useEffect, useRef, useState } from "react";
import { Activity, Call, CallRemove, Clock, Maximize4, People, Shield } from "@/components/icons";
import { CardLink } from "@/components/shared/card-link";
import { FilterSelectBox } from "@/components/shared/filter-bar";
import { NoAccess } from "@/components/shared/no-access";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLive } from "../../hooks/use-live";
import { Link } from "@/i18n/navigation";
import { useUnits } from "@/hooks/use-units";
import { formatDuration, formatNumber, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  crowdedQueue,
  presence,
  queueTotals,
  type LiveData,
  type LoadedLive,
} from "../../lib/live";
import { LiveAgents } from "./live-agents";
import { LiveQueues } from "./live-queues";

const action = "h-10 rounded-xl px-4";

/** 8.1 Wallboard (Figma 628:46139). Shows no customer names, so it can stay on a wall. */
export function Wallboard({ data }: { data: LiveData }) {
  const t = useTranslations("Live");
  if (data.access === "none")
    return <NoAccess title={t("noAccess.title")} body={t("noAccess.body")} />;
  return <Board data={data} />;
}

function Board({ data }: { data: LoadedLive }) {
  const t = useTranslations("Live");
  const units = useUnits();
  const { agents: everyone, queues: allQueues } = useLive(data);
  const [queueId, setQueueId] = useQueryState("queue", parseAsString);
  const { ref, isFull, enter } = useFullScreen();

  const queue = allQueues.find((q) => q.id === queueId);
  const queues = queue ? [queue] : allQueues;
  const agents = queue ? everyone.filter((a) => a.queues.some((q) => q.id === queue.id)) : everyone;
  const totals = queueTotals(queues, data.answered);
  const now = presence(agents);
  const crowded = crowdedQueue(queues);
  const share = (n: number | null) => (n === null ? "—" : formatPercent(Math.round(n * 10) / 10));
  const level = totals.serviceLevel === null ? null : Math.round(totals.serviceLevel);

  return (
    <div ref={ref} className={cn("flex flex-col gap-5", isFull && "overflow-y-auto bg-page p-8")}>
      <PageHeader
        title={t("wallboard.title")}
        subtitle={t("wallboard.subtitle", {
          scope: data.viewer.team ?? t("wallboard.allTeams"),
          timeZone: data.timeZone,
        })}
        actions={
          !isFull && (
            <>
              <FilterSelectBox
                select={{
                  key: "queue",
                  label: t("queues.queue"),
                  allLabel: t("wallboard.allQueues"),
                  value: queue?.id ?? null,
                  options: allQueues.map((q) => ({ value: q.id, label: q.name })),
                  onChange: setQueueId,
                }}
              />
              <Button className={action} onClick={enter}>
                <Maximize4 />
                {t("wallboard.fullScreen")}
              </Button>
            </>
          )
        }
      />
      {(crowded || data.atRisk.length > 0) && (
        <div
          role="status"
          className="flex flex-wrap items-center gap-3 rounded-2xl border border-negative-line bg-negative-bg px-4 py-2.5 text-mini font-medium text-negative"
        >
          <Badge variant="negative">{t("wallboard.live")}</Badge>
          <p className="min-w-48 flex-1">
            {crowded &&
              t("wallboard.crowded", {
                queue: crowded.name,
                count: crowded.live.waiting,
                time: units.seconds(crowded.live.longestWait),
              })}
            {crowded && data.atRisk.length > 0 && " · "}
            {data.atRisk.length > 0 && t("wallboard.atRisk", { count: data.atRisk.length })}
          </p>
          {!isFull && (
            <Button asChild variant="outline" size="sm" className="rounded-full">
              {crowded ? (
                <Link href={`/organization/queues/${crowded.id}`}>{t("wallboard.openQueue")}</Link>
              ) : (
                <Link href="/chat">{t("wallboard.openChat")}</Link>
              )}
            </Button>
          )}
        </div>
      )}
      <ul
        className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-5"
        aria-label={t("wallboard.numbers")}
      >
        <StatCard
          label={t("stats.waiting")}
          value={formatNumber(totals.waiting)}
          note={
            totals.waiting
              ? t("stats.longest", { time: formatDuration(totals.longest) })
              : t("stats.nobody")
          }
          tone={totals.waiting ? "warning" : "positive"}
          icon={People}
        />
        <StatCard
          label={t("stats.level")}
          value={share(level)}
          note={t("stats.target", { target: share(totals.target) })}
          tone={level !== null && level >= (totals.target ?? 0) ? "positive" : "warning"}
          icon={Shield}
        />
        <StatCard
          label={t("stats.answered")}
          value={formatNumber(totals.answered)}
          note={t("stats.answerRate", { rate: share(totals.answerRate) })}
          tone="positive"
          icon={Call}
        />
        <StatCard
          label={t("stats.abandoned")}
          value={formatNumber(totals.abandoned)}
          note={t("stats.abandonRate", { rate: share(totals.abandonRate) })}
          tone={(totals.abandonRate ?? 0) > 5 ? "negative" : "neutral"}
          icon={CallRemove}
        />
        <StatCard
          label={t("stats.speed")}
          value={totals.avgWait === null ? "—" : formatDuration(Math.round(totals.avgWait))}
          note={t("stats.speedNote")}
          tone="neutral"
          icon={Clock}
        />
      </ul>
      <div className="grid gap-3 lg:grid-cols-2">
        <SectionCard
          tour="live-queues"
          title={t("queues.title")}
          subtitle={t("queues.subtitle")}
          action={!isFull && <CardLink href="/live/calls">{t("queues.link")}</CardLink>}
        >
          <LiveQueues queues={queues} agents={agents} />
        </SectionCard>
        <SectionCard
          title={t("agents.title")}
          subtitle={t("agents.subtitle", { online: now.online, available: now.available })}
          action={!isFull && <CardLink href="/agents/live">{t("agents.link")}</CardLink>}
        >
          <LiveAgents agents={agents} max={isFull ? 14 : 7} />
        </SectionCard>
      </div>
      {isFull && (
        <p className="flex items-center gap-1.5 text-micro text-text-muted">
          <Activity className="size-3.5" />
          {t("wallboard.leaveFull")}
        </p>
      )}
    </div>
  );
}

function useFullScreen() {
  const ref = useRef<HTMLDivElement>(null);
  const [isFull, setFull] = useState(false);
  useEffect(() => {
    const update = () =>
      setFull(document.fullscreenElement !== null && document.fullscreenElement === ref.current);
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);
  // The browser may refuse; the page then simply stays as it is.
  const enter = () => void ref.current?.requestFullscreen?.().catch(() => {});
  return { ref, isFull, enter };
}
