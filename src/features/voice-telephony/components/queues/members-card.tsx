"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { DataTable, type Column } from "@/components/shared/data-table";
import { EmptyLine } from "@/components/shared/empty-state";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import { useDirection } from "@/components/ui/direction";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatNumber } from "@/lib/format";
import {
  addMembers,
  isOnline,
  priorities,
  type MemberRow,
  type Priority,
  type QueueAgent,
  type QueueMember,
} from "../../lib/queues";
import { AddAgentsDialog } from "./add-agents-dialog";
import { AgentName } from "./agent-name";
import { AgentStateBadge } from "./agent-state-badge";

/** Shown before "show all". */
const FIRST = 7;

/** Who is in the queue. Changes stay a draft until the page is saved. */
export function MembersCard({
  rows,
  agents,
  disabled,
  onChange,
}: {
  rows: MemberRow[];
  agents: QueueAgent[];
  disabled: boolean;
  onChange: (members: QueueMember[]) => void;
}) {
  const t = useTranslations("Queues");
  const dir = useDirection();
  const [adding, setAdding] = useState(false);
  const [all, setAll] = useState(false);
  const members = rows.map(({ agentId, priority }): QueueMember => ({ agentId, priority }));
  const inQueue = new Set(members.map((m) => m.agentId));
  const online = rows.filter((m) => isOnline(m.agent)).length;

  const setPriority = (agentId: string, priority: Priority) =>
    onChange(members.map((m) => (m.agentId === agentId ? { ...m, priority } : m)));

  const columns: Column<MemberRow>[] = [
    {
      key: "agent",
      header: t("members.agent"),
      className: "w-full max-w-0 min-w-48",
      cell: (m) => <AgentName agent={m.agent} />,
    },
    {
      key: "priority",
      header: t("members.priority"),
      cell: (m) => (
        <Select
          value={m.priority}
          disabled={disabled}
          onValueChange={(v) => setPriority(m.agentId, v as Priority)}
        >
          <SelectTrigger
            size="sm"
            aria-label={t("members.priorityOf", { name: m.agent.name })}
            className="rounded-full bg-page text-mini dark:bg-page"
          >
            <SelectValue>{t("members.priorityValue", { value: m.priority })}</SelectValue>
          </SelectTrigger>
          <SelectContent dir={dir} position="popper">
            {priorities.map((p) => (
              <SelectItem key={p} value={p}>
                {t("members.priorityValue", { value: p })}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
    {
      key: "state",
      header: t("members.state"),
      cell: (m) => <AgentStateBadge state={m.agent.state} />,
    },
    {
      key: "remove",
      header: <span className="sr-only">{t("members.remove")}</span>,
      className: "text-end",
      cell: (m) => (
        <Button
          variant="ghost"
          size="sm"
          className="text-negative hover:text-negative"
          disabled={disabled}
          aria-label={t("members.removeOf", { name: m.agent.name })}
          onClick={() => onChange(members.filter((x) => x.agentId !== m.agentId))}
        >
          {t("members.remove")}
        </Button>
      ),
    },
  ];

  return (
    <SectionCard
      title={t("members.title")}
      subtitle={t("members.subtitle", { count: rows.length, online: formatNumber(online) })}
      action={
        <Button
          variant="outline"
          size="sm"
          className="rounded-lg"
          disabled={disabled}
          onClick={() => setAdding(true)}
        >
          {t("agents.open")}
        </Button>
      }
    >
      {rows.length === 0 ? (
        <EmptyLine>{t("members.empty")}</EmptyLine>
      ) : (
        <DataTable
          label={t("members.title")}
          columns={columns}
          rows={all ? rows : rows.slice(0, FIRST)}
          rowKey={(m) => m.agentId}
        />
      )}
      {rows.length > FIRST && (
        <Button variant="quiet" size="sm" className="self-start" onClick={() => setAll(!all)}>
          {all ? t("members.showLess") : t("members.showAll", { count: rows.length - FIRST })}
        </Button>
      )}
      {adding && (
        <AddAgentsDialog
          agents={agents.filter((a) => !inQueue.has(a.id))}
          onClose={() => setAdding(false)}
          onAdd={async (ids) => {
            onChange(addMembers(members, ids));
            setAdding(false);
          }}
        />
      )}
    </SectionCard>
  );
}
