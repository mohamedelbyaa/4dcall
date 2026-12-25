"use client";

import type { ReactNode } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export interface Column<Row> {
  key: string;
  header: ReactNode;
  cell: (row: Row) => ReactNode;
  /** Width and alignment, on the header and the cells. */
  className?: string;
}

export interface TableSelection<Row> {
  selected: ReadonlySet<string>;
  onToggle: (key: string) => void;
  /** Header of the checkbox column, for screen readers. */
  label: string;
  rowLabel: (row: Row) => string;
}

/**
 * Rows of a list page. Filtering and paging happen outside: `rows` is the page to show.
 * To make a whole row open something, give one cell a link with `after:absolute after:inset-0`
 * and put `relative z-10` on the row's other controls.
 */
export function DataTable<Row>({
  label,
  columns,
  rows,
  rowKey,
  selection,
  hideHeader,
  edge = "px-3",
}: {
  label: string;
  columns: Column<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  selection?: TableSelection<Row>;
  /** Keeps the column names for screen readers only. */
  hideHeader?: boolean;
  /** Horizontal padding of the first and last cell. */
  edge?: string;
}) {
  const last = columns.length - 1;
  const cellEdge = (i: number) =>
    cn((i > 0 || selection) && i < last ? "px-1.5" : edge, i === 0 && selection && "ps-1.5");
  return (
    <Table aria-label={label}>
      <TableHeader className={cn(hideHeader && "sr-only")}>
        <TableRow className="hover:bg-transparent">
          {selection && (
            <TableHead>
              <span className="sr-only">{selection.label}</span>
            </TableHead>
          )}
          {columns.map((c, i) => (
            <TableHead
              key={c.key}
              className={cn(cellEdge(i), c.className, "h-9 text-mini font-medium text-text-muted")}
            >
              {c.header}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => {
          const key = rowKey(row);
          const checked = selection?.selected.has(key) ?? false;
          return (
            <TableRow
              key={key}
              data-state={checked ? "selected" : undefined}
              className="relative data-[state=selected]:bg-muted/50"
            >
              {selection && (
                <TableCell className={cn("w-px py-3 pe-1.5", edge)}>
                  <Checkbox
                    className="relative z-10 block"
                    checked={checked}
                    onCheckedChange={() => selection.onToggle(key)}
                    aria-label={selection.rowLabel(row)}
                  />
                </TableCell>
              )}
              {columns.map((c, i) => (
                <TableCell key={c.key} className={cn("py-3", cellEdge(i), c.className)}>
                  {c.cell(row)}
                </TableCell>
              ))}
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

/** Line under a table: what is shown, and Previous / Next when there is more than one page. */
export function TableFooter({
  children,
  previousLabel,
  nextLabel,
  page,
  pageCount,
  onPageChange,
  className,
}: {
  children: ReactNode;
  previousLabel: string;
  nextLabel: string;
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  className?: string;
}) {
  const button =
    "h-9 rounded-lg border border-line px-3 text-mini font-medium text-text-strong outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50";
  return (
    <div className={cn("flex min-h-9 items-center justify-between gap-3", className)}>
      <div className="flex items-center gap-3 text-mini text-text-muted" aria-live="polite">
        {children}
      </div>
      {pageCount > 1 && (
        <div className="flex gap-1">
          <button
            type="button"
            className={button}
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            {previousLabel}
          </button>
          <button
            type="button"
            className={button}
            disabled={page >= pageCount}
            onClick={() => onPageChange(page + 1)}
          >
            {nextLabel}
          </button>
        </div>
      )}
    </div>
  );
}
