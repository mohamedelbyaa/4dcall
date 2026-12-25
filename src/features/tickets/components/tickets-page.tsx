"use client";

import { useTranslations } from "next-intl";
import { parseAsBoolean, useQueryState } from "nuqs";
import { useState } from "react";
import { Add, Kanban, RowVertical, Ticket as TicketIcon } from "@/components/icons";
import type { Column } from "@/components/shared/data-table";
import { ListCard } from "@/components/shared/list-card";
import { NoAccess } from "@/components/shared/no-access";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { useListLabels } from "@/hooks/use-list-labels";
import { Link } from "@/i18n/navigation";

import { cn } from "@/lib/utils";
import { useNow } from "../hooks/use-now";
import { useTicketList } from "../hooks/use-tickets";
import { useWhen } from "../hooks/use-when";
import { slaOf } from "../lib/sla";
import { lateStates, NOBODY, teamKey } from "../lib/tickets";
import {
  priorities,
  ticketStatuses,
  type Requester,
  type Ticket,
  type TicketsData,
  type TicketStatus,
} from "../lib/types";
import { CreateTicketDialog } from "./create-ticket-dialog";
import { TicketBoard } from "./ticket-board";
import { PriorityBadge, SlaBadge, StatusBadge } from "./ticket-badges";

/**
 * Tickets (6.1): a list in the look of the Queues page, or the board designed in Demo.
 * The URL keeps which one.
 */
export function TicketsPage({ data, requesters }: { data: TicketsData; requesters: Requester[] }) {
  const t = useTranslations("Tickets");
  if (data.access === "none")
    return <NoAccess title={t("noAccess.title")} body={t("noAccess.body")} />;
  return <Tickets data={data} requesters={requesters} />;
}

const layouts = [
  { key: "list", value: null, icon: RowVertical },
  { key: "board", value: "board", icon: Kanban },
] as const;

function Tickets({
  data,
  requesters,
}: {
  data: Exclude<TicketsData, { access: "none" }>;
  requesters: Requester[];
}) {
  const t = useTranslations("Tickets");
  const listLabels = useListLabels();
  const now = useNow(data.now);
  const when = useWhen(now, data.timeZone);
  const list = useTicketList(data.tickets, data.viewer, now);
  const { query, found, setFilters } = list;
  const [creating, setCreating] = useState<TicketStatus | null>(null);
  // ?new=true comes from the search and its shortcut.
  const [asked, setAsked] = useQueryState("new", parseAsBoolean.withDefault(false));

  const nameOf = (id: string) => data.agents.find((a) => a.id === id)?.name ?? "";
  const text = "text-mini text-text-default";
  const columns: Column<Ticket>[] = [
    {
      key: "ticket",
      header: t("fields.ticket"),
      className: "min-w-56 max-w-80",
      cell: (k) => (
        <>
          {/* The link covers the whole row. */}
          <Link
            href={`/tickets/${k.id}`}
            className="block truncate text-mini font-medium text-text-strong outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"
          >
            <bdi>{k.subject}</bdi>
          </Link>
          <span className="block pt-0.5 text-micro text-text-muted">
            <bdi>{k.id}</bdi>
          </span>
        </>
      ),
    },
    {
      key: "customer",
      header: t("fields.customer"),
      className: "max-w-48",
      cell: (k) => (
        <>
          <span className={cn(text, "block truncate")}>
            <bdi>{k.requester.name}</bdi>
          </span>
          <span className="block truncate pt-0.5 text-micro text-text-muted">
            <bdi>{k.requester.company}</bdi>
          </span>
        </>
      ),
    },
    { key: "status", header: t("fields.status"), cell: (k) => <StatusBadge status={k.status} /> },
    {
      key: "priority",
      header: t("fields.priority"),
      cell: (k) => <PriorityBadge priority={k.priority} />,
    },
    {
      key: "assignee",
      header: t("fields.assignee"),
      cell: (k) => (
        <>
          <span className={cn(text, "block")}>
            {k.assigneeId ? <bdi>{nameOf(k.assigneeId)}</bdi> : t("unassigned")}
          </span>
          <span className="block pt-0.5 text-micro text-text-muted">
            <bdi>{k.team}</bdi>
          </span>
        </>
      ),
    },
    { key: "sla", header: t("fields.sla"), cell: (k) => <SlaBadge sla={slaOf(k, now)} /> },
    {
      key: "updated",
      header: t("fields.updated"),
      cell: (k) => <span className={cn(text, "tabular-nums")}>{when(k.updatedAt)}</span>,
    },
  ];

  return (
    <div className={cn("flex flex-col gap-5", list.board && "flex-1")}>
      <PageHeader
        title={t("title")}
        subtitle={list.board ? t("board.subtitle", { count: list.overdue }) : t("subtitle")}
        actions={
          <>
            <div
              role="group"
              aria-label={t("layout.label")}
              className="flex h-10 items-center rounded-xl border border-line bg-surface p-1"
            >
              {layouts.map(({ key, value, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={list.query.layout === value}
                  aria-label={t(`layout.${key}`)}
                  title={t(`layout.${key}`)}
                  onClick={() => list.setLayout(value)}
                  className={cn(
                    "flex h-full w-10 items-center justify-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                    list.query.layout === value
                      ? "bg-field text-text-strong dark:bg-surface-muted"
                      : "text-text-muted hover:text-text-strong",
                  )}
                >
                  <Icon className="size-4" />
                </button>
              ))}
            </div>
            <Button className="h-10 rounded-xl px-4" onClick={() => setCreating("open")}>
              <Add />
              {t("create.open")}
            </Button>
          </>
        }
      />
      {list.board ? (
        <TicketBoard context={data} list={list} now={now} onCreate={setCreating} />
      ) : (
        <ListCard
          labels={listLabels}
          title={t("list.title")}
          subtitle={t("list.subtitle", { count: found.length })}
          search={{ label: t("list.search"), value: query.q, onChange: (q) => setFilters({ q }) }}
          selects={[
            {
              key: "status",
              label: t("fields.status"),
              allLabel: t("list.allStatuses"),
              value: query.status,
              options: ticketStatuses.map((v) => ({ value: v, label: t(`status.${v}`) })),
              onChange: (v) => setFilters({ status: ticketStatuses.find((x) => x === v) ?? null }),
            },
            {
              key: "priority",
              label: t("fields.priority"),
              allLabel: t("list.allPriorities"),
              value: query.priority,
              options: priorities.map((v) => ({ value: v, label: t(`priority.${v}`) })),
              onChange: (v) => setFilters({ priority: priorities.find((x) => x === v) ?? null }),
            },
            {
              key: "category",
              label: t("fields.category"),
              allLabel: t("list.allCategories"),
              value: query.category,
              options: data.categories.map((c) => ({ value: c.id, label: c.name })),
              onChange: (category) => setFilters({ category }),
            },
            {
              key: "assignee",
              label: t("fields.assignee"),
              allLabel: t("list.allAssignees"),
              value: query.assignee,
              options: [
                { value: NOBODY, label: t("unassigned") },
                { value: data.viewer.id, label: t("list.mine") },
                { value: teamKey(data.viewer.team), label: t("list.myTeam") },
                ...data.agents
                  .filter((a) => a.id !== data.viewer.id)
                  .map((a) => ({ value: a.id, label: a.name })),
              ],
              onChange: (assignee) => setFilters({ assignee }),
            },
            {
              key: "sla",
              label: t("fields.sla"),
              allLabel: t("list.allSla"),
              value: query.sla,
              options: lateStates.map((v) => ({ value: v, label: t(`list.${v}`) })),
              onChange: (v) => setFilters({ sla: lateStates.find((x) => x === v) ?? null }),
            },
          ]}
          columns={columns}
          total={list.total}
          found={found}
          page={query.page}
          onPageChange={list.setPage}
          onClearFilters={list.clearFilters}
          empty={{
            icon: TicketIcon,
            title: t("list.empty"),
            body: t("list.emptyBody"),
          }}
        />
      )}
      {(creating || asked) && (
        <CreateTicketDialog
          context={data}
          requesters={requesters}
          initialStatus={creating ?? undefined}
          onClose={() => {
            setCreating(null);
            if (asked) void setAsked(null);
          }}
        />
      )}
    </div>
  );
}
