"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Add, Call, ExportIcon, Profile2User, Routing2, Star1, User } from "@/components/icons";
import { ActionToast } from "@/components/shared/action-toast";
import type { Column } from "@/components/shared/data-table";
import { bulkButton, ListCard } from "@/components/shared/list-card";
import { NoAccess } from "@/components/shared/no-access";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { canEditPerson, PersonName, seatsUsed } from "@/features/organization";
import { useListLabels } from "@/hooks/use-list-labels";
import { Link } from "@/i18n/navigation";
import { downloadCsv, toCsv } from "@/lib/csv";
import { formatAgo, formatNumber, formatPercent } from "@/lib/format";
import { useAgentList } from "../../hooks/use-agents";
import { agentStats, NO_QUEUE, isUnrouted } from "../../lib/agents";
import { agentStatuses, skillNames, type Agent, type AgentsData } from "../../lib/types";
import { AgentStatusBadge } from "../agent-status";
import { AgentsTabs } from "./agents-tabs";
import { BulkDialog, bulkActions, type BulkAction } from "./bulk-dialog";

const action = "h-10 rounded-xl px-4";

/** 17.1 All agents (Figma 628:62453). */
export function AgentsPage({ data }: { data: AgentsData }) {
  const t = useTranslations("Agents");
  if (data.access === "none")
    return <NoAccess title={t("noAccess.title")} body={t("noAccess.body")} />;
  return <Agents data={data} />;
}

function Agents({ data }: { data: Exclude<AgentsData, { access: "none" }> }) {
  const t = useTranslations("Agents.list");
  const agentsText = useTranslations("Agents");
  const locale = useLocale();
  const labels = useListLabels();
  const { query, agents, people, queues, found, setFilters, clearFilters, setPage } =
    useAgentList(data);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [bulk, setBulk] = useState<BulkAction | null>(null);

  const manage = data.access === "manage";
  const stats = agentStats(agents);
  const used = seatsUsed(people);
  const picked = agents.filter((a) => selected.has(a.id) && canEditPerson(data.viewer, a.person));

  const exportCsv = () =>
    downloadCsv(
      `agents_${new Date().toISOString().slice(0, 10)}.csv`,
      toCsv([
        (["agent", "email", "ext", "team", "queue", "skill", "status"] as const).map((c) =>
          t(`columns.${c}`),
        ),
        ...found.map((a) => [
          a.person.name,
          a.person.email,
          a.details.ext,
          a.person.team ?? "",
          a.queues.map((q) => q.name).join(", "),
          a.details.routing.skills.map((s) => agentsText(`skillNames.${s.name}`)).join(", "),
          agentsText(`statuses.${a.status}`),
        ]),
      ]),
    );

  const text = "text-mini text-text-default";
  const columns: Column<Agent>[] = [
    {
      key: "agent",
      header: t("columns.agent"),
      cell: (a) => (
        <Link
          href={`/agents/${a.id}`}
          className="block outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring/50"
        >
          <PersonName name={a.person.name} note={a.person.email} />
        </Link>
      ),
    },
    { key: "ext", header: t("columns.ext"), className: text, cell: (a) => a.details.ext },
    {
      key: "team",
      header: t("columns.team"),
      className: text,
      cell: (a) => <bdi>{a.person.team ?? "—"}</bdi>,
    },
    {
      key: "queue",
      header: t("columns.queue"),
      className: text,
      cell: (a) =>
        isUnrouted(a) ? (
          <Badge variant="negative">{t("needsRouting")}</Badge>
        ) : (
          <Names names={a.queues.map((q) => q.name)} />
        ),
    },
    {
      key: "skill",
      header: t("columns.skill"),
      className: text,
      cell: (a) => (
        <Names names={a.details.routing.skills.map((s) => agentsText(`skillNames.${s.name}`))} />
      ),
    },
    {
      key: "status",
      header: t("columns.status"),
      cell: (a) => <AgentStatusBadge status={a.status} />,
    },
    {
      key: "csat",
      header: t("columns.csat"),
      className: `${text} text-end`,
      cell: (a) => a.details.csat?.toFixed(1) ?? "—",
    },
    {
      key: "open",
      header: t("columns.open"),
      className: `${text} text-end`,
      cell: (a) => formatNumber(a.details.openTickets),
    },
    {
      key: "lastActive",
      header: t("columns.lastActive"),
      className: text,
      cell: (a) =>
        a.person.lastActiveAt ? formatAgo(a.person.lastActiveAt, data.now, locale) : t("never"),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={agentsText("title")}
        subtitle={t(manage ? "subtitle" : "subtitleTeam", {
          count: stats.total,
          online: stats.online,
          used,
          seats: data.seats,
          team: data.viewer.team ?? "",
        })}
        actions={
          manage && (
            <>
              <Button
                variant="outline"
                className={action}
                disabled={found.length === 0}
                onClick={exportCsv}
              >
                <ExportIcon />
                {t("export")}
              </Button>
              <Button asChild className={action}>
                <Link href="/agents/new">
                  <Add />
                  {t("add")}
                </Link>
              </Button>
            </>
          )
        }
      />
      <AgentsTabs active="all" />
      <ul
        className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-5"
        aria-label={t("stats.label")}
      >
        <StatCard
          label={t("stats.total")}
          value={formatNumber(stats.total)}
          note={manage ? t("stats.totalNote", { seats: data.seats }) : t("stats.inTeam")}
          tone="neutral"
          icon={Profile2User}
        />
        <StatCard
          label={t("stats.online")}
          value={formatNumber(stats.online)}
          note={t("stats.onlineNote", {
            share: formatPercent(stats.total ? Math.round((stats.online / stats.total) * 100) : 0),
          })}
          tone="positive"
          icon={User}
        />
        <StatCard
          label={t("stats.onCall")}
          value={formatNumber(stats.onCall)}
          note={t("stats.onCallNote", { count: stats.busy })}
          tone="neutral"
          icon={Call}
        />
        <StatCard
          label={t("stats.csat")}
          value={stats.csat?.toFixed(1) ?? "—"}
          note={t("stats.csatNote")}
          tone="neutral"
          icon={Star1}
        />
        <StatCard
          label={t("stats.unrouted")}
          value={formatNumber(stats.unrouted)}
          note={t(stats.unrouted ? "stats.unroutedNote" : "stats.allRouted")}
          tone={stats.unrouted ? "negative" : "positive"}
          icon={Routing2}
        />
      </ul>
      <ListCard
        labels={labels}
        title={t("title")}
        subtitle={t("shown", { count: found.length })}
        search={{ label: t("search"), value: query.q, onChange: (q) => setFilters({ q }) }}
        selects={[
          {
            key: "team",
            label: t("columns.team"),
            allLabel: t("allTeams"),
            value: query.team,
            options: data.teams.map((v) => ({ value: v, label: v })),
            onChange: (team) => setFilters({ team }),
          },
          {
            key: "status",
            label: t("columns.status"),
            allLabel: t("allStatuses"),
            value: query.status,
            options: agentStatuses.map((v) => ({ value: v, label: agentsText(`statuses.${v}`) })),
            onChange: (v) => setFilters({ status: agentStatuses.find((x) => x === v) ?? null }),
          },
          {
            key: "queue",
            label: t("columns.queue"),
            allLabel: t("allQueues"),
            value: query.queue,
            options: [
              { value: NO_QUEUE, label: t("needsRouting") },
              ...queues.map((q) => ({ value: q.id, label: q.name })),
            ],
            onChange: (queue) => setFilters({ queue }),
          },
          {
            key: "skill",
            label: t("columns.skill"),
            allLabel: t("allSkills"),
            value: query.skill,
            options: skillNames.map((v) => ({ value: v, label: agentsText(`skillNames.${v}`) })),
            onChange: (skill) => setFilters({ skill }),
          },
        ]}
        columns={columns}
        total={agents.length}
        found={found}
        page={query.page}
        onPageChange={setPage}
        onClearFilters={clearFilters}
        empty={{ icon: Profile2User, title: t("emptyTitle"), body: t("emptyBody") }}
        selection={
          manage
            ? {
                selected,
                onChange: setSelected,
                rowLabel: (a) => t("selectAgent", { name: a.person.name }),
                actions: bulkActions.map((kind) => (
                  <Button key={kind} {...bulkButton} onClick={() => setBulk(kind)}>
                    {agentsText(`bulk.${kind}.open`)}
                  </Button>
                )),
              }
            : undefined
        }
      />
      {bulk && (
        <BulkDialog
          action={bulk}
          agents={picked}
          queues={queues}
          teams={data.teams}
          viewerName={data.viewer.name}
          onClose={() => setBulk(null)}
          onDone={() => {
            setBulk(null);
            setSelected(new Set());
            toast.custom(() => (
              <ActionToast title={agentsText(`bulk.${bulk}.done`, { count: picked.length })} />
            ));
          }}
        />
      )}
    </div>
  );
}

/** The first name and how many more there are; all of them on hover. */
function Names({ names }: { names: string[] }) {
  if (names.length === 0) return <>—</>;
  return (
    <span title={names.join(", ")} className="flex items-center gap-1.5">
      <bdi className="max-w-36 truncate">{names[0]}</bdi>
      {names.length > 1 && (
        <Badge variant="neutral">
          <bdi>+{names.length - 1}</bdi>
        </Badge>
      )}
    </span>
  );
}
