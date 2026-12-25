"use client";

import { useTranslations } from "next-intl";
import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";
import { useState } from "react";
import { toast } from "sonner";
import { Call, Clock, Pause, Profile2User, User, Warning2 } from "@/components/icons";
import { ActionToast } from "@/components/shared/action-toast";
import type { Column } from "@/components/shared/data-table";
import { ListCard } from "@/components/shared/list-card";
import { NoAccess } from "@/components/shared/no-access";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PersonName } from "@/features/organization";
import { useListLabels } from "@/hooks/use-list-labels";
import { useUnits } from "@/hooks/use-units";
import { Link } from "@/i18n/navigation";
import { downloadCsv, toCsv } from "@/lib/csv";
import { formatDuration, formatNumber, formatPercent } from "@/lib/format";
import { useLive } from "../../hooks/use-live";
import { isWorking } from "../../lib/agents";
import {
  IDLE_SECONDS,
  presence,
  type LiveAgent,
  type LiveData,
  type LoadedLive,
} from "../../lib/live";
import { agentStatuses } from "../../lib/types";
import { AgentStatusBadge } from "../agent-status";
import { AgentsHeader } from "../agents/agents-header";
import { AgentsTabs } from "../agents/agents-tabs";
import { StateDialog } from "./state-dialog";

const liveStatuses = agentStatuses.filter((s) => s !== "invited" && s !== "deactivated");
const params = {
  q: parseAsString.withDefault(""),
  team: parseAsString,
  state: parseAsStringLiteral(liveStatuses),
  queue: parseAsString,
  page: parseAsInteger.withDefault(1),
};

/** 17.1b Agents · Live now (Figma 628:46457). */
export function AgentsLivePage({ data }: { data: LiveData }) {
  const t = useTranslations("Agents.noAccess");
  if (data.access === "none") return <NoAccess title={t("title")} body={t("body")} />;
  return <AgentsLive data={data} />;
}

function AgentsLive({ data }: { data: LoadedLive }) {
  const t = useTranslations("Live.now");
  const list = useTranslations("Agents.list");
  const statuses = useTranslations("Agents.statuses");
  const labels = useListLabels();
  const units = useUnits();
  const { agents, people, queues } = useLive(data);
  const [query, setQuery] = useQueryStates(params);
  const [editing, setEditing] = useState<LiveAgent | null>(null);

  const text = query.q.trim().toLowerCase();
  const found = agents
    .filter(
      (a) =>
        `${a.person.name} ${a.details.ext}`.toLowerCase().includes(text) &&
        (!query.team || a.person.team === query.team) &&
        (!query.state || a.status === query.state) &&
        (!query.queue || a.queues.some((q) => q.id === query.queue)),
    )
    .sort(
      (a, b) => Number(isWorking(b.status)) - Number(isWorking(a.status)) || b.seconds - a.seconds,
    );
  const now = presence(agents);
  const [idle] = now.idle;
  const setFilters = (patch: Partial<Omit<typeof query, "page">>) =>
    setQuery({ ...patch, page: null });
  const queueNames = (a: LiveAgent) => a.queues.map((q) => q.name).join(", ") || "—";

  const exportCsv = () =>
    downloadCsv(
      `agents_live_${new Date().toISOString().slice(0, 16).replace(":", "-")}.csv`,
      toCsv([
        [
          list("columns.agent"),
          t("state"),
          t("inState"),
          t("queues"),
          t("callsToday"),
          t("chatsOpen"),
        ],
        ...found.map((a) => [
          a.person.name,
          statuses(a.status),
          isWorking(a.status) ? formatDuration(a.seconds) : "",
          queueNames(a),
          String(data.loads[a.id]?.calls ?? 0),
          String(data.loads[a.id]?.chats ?? 0),
        ]),
      ]),
    );

  const cell = "text-mini text-text-default";
  const columns: Column<LiveAgent>[] = [
    {
      key: "agent",
      header: list("columns.agent"),
      cell: (a) => (
        <Link
          href={`/agents/${a.id}`}
          className="block outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring/50"
        >
          <PersonName name={a.person.name} />
        </Link>
      ),
    },
    {
      key: "state",
      header: t("state"),
      cell: (a) => (
        <span className="flex flex-wrap items-center gap-1.5">
          <AgentStatusBadge status={a.status} />
          {a.next && <Badge variant="neutral">{t("then", { state: statuses(a.next) })}</Badge>}
          {a.status === "available" && a.seconds > IDLE_SECONDS && (
            <Badge variant="warning">{t("idle")}</Badge>
          )}
        </span>
      ),
    },
    {
      key: "inState",
      header: t("inState"),
      className: `${cell} text-end tabular-nums`,
      cell: (a) => (isWorking(a.status) ? formatDuration(a.seconds) : "—"),
    },
    {
      key: "queues",
      header: t("queues"),
      className: `${cell} max-w-56`,
      cell: (a) => (
        <bdi className="block truncate" title={queueNames(a)}>
          {queueNames(a)}
        </bdi>
      ),
    },
    {
      key: "calls",
      header: t("callsToday"),
      className: `${cell} text-end`,
      cell: (a) => formatNumber(data.loads[a.id]?.calls ?? 0),
    },
    {
      key: "chats",
      header: t("chatsOpen"),
      className: `${cell} text-end`,
      cell: (a) => formatNumber(data.loads[a.id]?.chats ?? 0),
    },
    {
      key: "actions",
      header: <span className="sr-only">{t("actions")}</span>,
      className: "text-end",
      cell: (a) => (
        <Button
          variant="outline"
          size="sm"
          className="relative z-10 rounded-full"
          aria-label={t("changeOf", { name: a.person.name })}
          onClick={() => setEditing(a)}
        >
          {t("change")}
        </Button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <AgentsHeader
        data={data}
        agents={agents}
        people={people}
        onExport={found.length ? exportCsv : undefined}
      />
      <AgentsTabs active="live" />
      <ul
        className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-5"
        aria-label={t("numbers")}
      >
        <StatCard
          label={t("online")}
          value={formatNumber(now.online)}
          note={t("ofAgents", { count: now.total })}
          tone="positive"
          icon={User}
        />
        <StatCard
          label={statuses("available")}
          value={formatNumber(now.available)}
          note={t("ofOnline", {
            share: formatPercent(now.online ? Math.round((now.available / now.online) * 100) : 0),
          })}
          tone={now.available ? "positive" : "warning"}
          icon={Profile2User}
        />
        <StatCard
          label={statuses("onCall")}
          value={formatNumber(now.onCall)}
          note={
            now.avgCall === null
              ? t("nobody")
              : t("average", { time: formatDuration(Math.round(now.avgCall)) })
          }
          tone="neutral"
          icon={Call}
        />
        <StatCard
          label={statuses("break")}
          value={formatNumber(now.onBreak)}
          note={now.onBreak ? t("longest", { time: units.seconds(now.longestBreak) }) : t("nobody")}
          tone={now.onBreak ? "warning" : "neutral"}
          icon={Pause}
        />
        <StatCard
          label={t("idleOver", { time: units.seconds(IDLE_SECONDS) })}
          value={formatNumber(now.idle.length)}
          note={idle ? t("checkIn", { name: idle.person.name }) : t("nobody")}
          tone={idle ? "negative" : "positive"}
          icon={idle ? Warning2 : Clock}
        />
      </ul>
      <ListCard
        tour="live-agents"
        labels={labels}
        title={t("title")}
        subtitle={t("shown", { count: found.length })}
        search={{ label: t("search"), value: query.q, onChange: (q) => setFilters({ q }) }}
        selects={[
          {
            key: "team",
            label: list("columns.team"),
            allLabel: list("allTeams"),
            value: query.team,
            options: data.teams.map((v) => ({ value: v, label: v })),
            onChange: (team) => setFilters({ team }),
          },
          {
            key: "state",
            label: t("state"),
            allLabel: list("allStatuses"),
            value: query.state,
            options: liveStatuses.map((v) => ({ value: v, label: statuses(v) })),
            onChange: (v) => setFilters({ state: liveStatuses.find((s) => s === v) ?? null }),
          },
          {
            key: "queue",
            label: list("columns.queue"),
            allLabel: list("allQueues"),
            value: query.queue,
            options: queues.map((q) => ({ value: q.id, label: q.name })),
            onChange: (queue) => setFilters({ queue }),
          },
        ]}
        columns={columns}
        total={agents.length}
        found={found}
        page={query.page}
        onPageChange={(page) => setQuery({ page })}
        onClearFilters={() => setQuery(null)}
        empty={{ icon: Profile2User, title: list("emptyTitle"), body: list("emptyBody") }}
      />
      {editing && (
        <StateDialog
          agent={editing}
          onClose={() => setEditing(null)}
          onDone={(state, later) => {
            setEditing(null);
            toast.custom(() => (
              <ActionToast
                title={t(later ? "changesLater" : "changed", {
                  name: editing.person.name,
                  state: statuses(state),
                })}
                body={t("told")}
              />
            ));
          }}
        />
      )}
    </div>
  );
}
