"use client";

import { useTranslations } from "next-intl";
import { DataTable, type Column } from "@/components/shared/data-table";
import { EmptyLine } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import type { Queue } from "@/features/voice-telephony";
import { Link } from "@/i18n/navigation";
import { formatDuration, formatNumber, formatPercent } from "@/lib/format";
import { isWorking } from "../../lib/agents";
import type { LiveAgent } from "../../lib/live";

/** Close to the target is a warning, far from it is a problem. */
const levelTone = (level: number, target: number) =>
  level >= target ? "positive" : level >= target - 10 ? "warning" : "negative";

/** Every queue right now: waiting, longest wait, people on it, and today's service level. */
export function LiveQueues({ queues, agents }: { queues: Queue[]; agents: LiveAgent[] }) {
  const t = useTranslations("Live.queues");
  if (queues.length === 0) return <EmptyLine>{t("empty")}</EmptyLine>;
  const online = new Set(agents.filter((a) => isWorking(a.status)).map((a) => a.id));
  const number = "text-mini text-end tabular-nums text-text-strong";
  const columns: Column<Queue>[] = [
    {
      key: "queue",
      header: t("queue"),
      cell: (q) => (
        <Link
          href={`/organization/queues/${q.id}`}
          className="text-mini font-medium text-text-strong outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring/50"
        >
          <bdi>{q.name}</bdi>
        </Link>
      ),
    },
    {
      key: "waiting",
      header: t("waiting"),
      className: number,
      cell: (q) => formatNumber(q.live.waiting),
    },
    {
      key: "longest",
      header: t("longest"),
      className: number,
      cell: (q) => (q.live.waiting ? formatDuration(q.live.longestWait) : "—"),
    },
    {
      key: "agents",
      header: t("agents"),
      className: number,
      cell: (q) => formatNumber(q.members.filter((m) => online.has(m.agentId)).length),
    },
    {
      key: "level",
      header: t("level"),
      className: "text-end",
      cell: (q) =>
        q.live.serviceLevel === null ? (
          "—"
        ) : (
          <Badge variant={levelTone(q.live.serviceLevel, q.live.serviceTarget)}>
            {formatPercent(q.live.serviceLevel)}
          </Badge>
        ),
    },
  ];
  return <DataTable label={t("title")} columns={columns} rows={queues} rowKey={(q) => q.id} />;
}
