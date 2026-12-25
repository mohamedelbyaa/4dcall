"use client";

import { useQueryStates } from "nuqs";
import { useTranslations } from "next-intl";
import { DataTable, type Column } from "@/components/shared/data-table";
import { EmptyLine } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { InitialsAvatar } from "@/components/ui/initials-avatar";
import { Link } from "@/i18n/navigation";
import { initialsOf } from "@/lib/initials";
import { cn } from "@/lib/utils";
import { useReportWords } from "../hooks/use-report-words";
import { filterParsers, type ReportChannel } from "../lib/filters";
import type { Body, Cell, TableRow, Unit } from "../lib/types";

const wholeRow =
  "text-start outline-none after:absolute after:inset-0 hover:underline focus-visible:after:ring-2 focus-visible:after:ring-ring/50 focus-visible:after:ring-inset";

/** A report's table. Rows open an agent, or filter Analytics to a channel, from their first cell. */
export function ReportTable({
  body,
  label,
}: {
  body: Extract<Body, { type: "table" }>;
  label: string;
}) {
  const t = useTranslations("Analytics");
  const words = useReportWords();
  const [, setFilters] = useQueryStates(filterParsers, { shallow: false });
  if (!body.rows.length) return <EmptyLine>{t("noRows")}</EmptyLine>;

  const content = (cell: Cell | undefined, unit?: Unit) => {
    const text = words.cell(cell, unit);
    if (typeof cell === "object" && cell !== null) {
      if ("badge" in cell) return <Badge variant={cell.tone}>{text}</Badge>;
      if ("person" in cell) {
        return (
          <span className="flex items-center gap-2">
            <InitialsAvatar initials={initialsOf(text)} size="sm" className="text-accent-text" />
            <bdi className="whitespace-nowrap">{text}</bdi>
          </span>
        );
      }
    }
    return <bdi>{text}</bdi>;
  };

  const mixed = (key: string) =>
    body.rows.some((r) => {
      const cell = r.cells[key];
      return typeof cell === "object" && cell !== null && "unit" in cell;
    });

  const columns: Column<TableRow>[] = body.columns.map((c, i) => ({
    key: c.key,
    header: words.column(c.key),
    className: cn("whitespace-nowrap", (c.unit || mixed(c.key)) && "text-end tabular-nums"),
    cell: (row) => {
      const shown = content(row.cells[c.key], c.unit);
      if (i > 0 || (!row.href && !row.channel)) return shown;
      return row.href ? (
        <Link href={row.href} className={wholeRow}>
          {shown}
        </Link>
      ) : (
        <button
          type="button"
          className={wholeRow}
          onClick={() => void setFilters({ channel: row.channel as ReportChannel })}
        >
          {shown}
        </button>
      );
    },
  }));

  return <DataTable label={label} columns={columns} rows={body.rows} rowKey={(r) => r.id} />;
}
