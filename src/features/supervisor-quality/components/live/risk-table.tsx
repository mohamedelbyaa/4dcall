"use client";

import { useTranslations } from "next-intl";
import { DataTable, type Column } from "@/components/shared/data-table";
import { EmptyLine } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { useUnits } from "@/hooks/use-units";
import { Link } from "@/i18n/navigation";
import { secondsSince, type SlaRisk } from "../../lib/live";
import { ChannelName } from "../agent-status";

/** Conversations whose first reply is due soon, the closest first. */
export function RiskTable({ rows, now }: { rows: SlaRisk[]; now: number }) {
  const t = useTranslations("Live.risk");
  const units = useUnits();
  if (rows.length === 0) return <EmptyLine>{t("empty")}</EmptyLine>;
  const text = "text-mini text-text-default";
  const minutes = (ms: number) => Math.floor(ms / 60_000);
  const columns: Column<SlaRisk>[] = [
    {
      key: "contact",
      header: t("contact"),
      cell: (r) => (
        <Link
          href="/chat"
          className="text-mini font-medium text-text-strong outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring/50"
        >
          <bdi>{r.contact}</bdi>
        </Link>
      ),
    },
    {
      key: "channel",
      header: t("channel"),
      className: text,
      cell: (r) => <ChannelName channel={r.channel} />,
    },
    {
      key: "waiting",
      header: t("waiting"),
      className: `${text} text-end`,
      cell: (r) => units.minutes(Math.floor(secondsSince(r.since, now) / 60)),
    },
    {
      key: "assignee",
      header: t("assignee"),
      className: text,
      cell: (r) => (r.assignee ? <bdi>{r.assignee}</bdi> : t("unassigned")),
    },
    {
      key: "due",
      header: t("due"),
      className: "text-end",
      cell: (r) => {
        const left = minutes(Date.parse(r.due) - now);
        return (
          <Badge variant={left < 3 ? "negative" : "warning"}>
            {left < 0 ? t("breached") : units.minutes(left)}
          </Badge>
        );
      },
    },
  ];
  return <DataTable label={t("title")} columns={columns} rows={rows} rowKey={(r) => r.id} />;
}
