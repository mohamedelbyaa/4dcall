"use client";

import type { ReactNode } from "react";
import { SearchZoomOut1, type AppIcon } from "@/components/icons";
import { DataTable, TableFooter, type Column } from "./data-table";
import { EmptyState } from "./empty-state";
import { FilterBar, type FilterSelect } from "./filter-bar";
import { SectionCard } from "./section-card";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";
import { paginate } from "@/lib/list";

/** The words every list shares. `useListLabels` in `@/hooks/use-list-labels` gives them translated. */
export interface ListLabels {
  select: string;
  selected: (count: number) => string;
  clearSelection: string;
  clearFilters: string;
  noResultsTitle: string;
  noResultsBody: string;
  previous: string;
  next: string;
  showing: (range: { from: string; to: string; total: string }) => string;
}

/** A list page's card: filters, table, pages, and actions on the ticked rows. */
export function ListCard<Row extends { id: string }>({
  labels,
  title,
  subtitle,
  search,
  selects,
  columns,
  total,
  found,
  page: pageNumber,
  onPageChange,
  onClearFilters,
  empty,
  selection,
  tour,
}: {
  labels: ListLabels;
  title: string;
  subtitle: string;
  search: { label: string; value: string; onChange: (value: string) => void };
  selects: FilterSelect[];
  columns: Column<Row>[];
  /** Rows before filtering: 0 = nothing exists yet. */
  total: number;
  found: Row[];
  page: number;
  onPageChange: (page: number) => void;
  onClearFilters: () => void;
  empty: { icon: AppIcon; title: string; body: string };
  /** Missing = this user can't change anything. */
  selection?: {
    selected: ReadonlySet<string>;
    onChange: (selected: ReadonlySet<string>) => void;
    rowLabel: (row: Row) => string;
    actions: ReactNode;
  };
  /** Name a guided tour points at this card with. */
  tour?: string;
}) {
  const page = paginate(found, pageNumber);

  const toggle = (id: string) => {
    const next = new Set(selection?.selected);
    if (!next.delete(id)) next.add(id);
    selection?.onChange(next);
  };

  return (
    <SectionCard title={title} subtitle={subtitle} tour={tour}>
      <FilterBar search={search} selects={selects} />
      {found.length > 0 ? (
        <DataTable
          label={title}
          columns={columns}
          rows={page.rows}
          rowKey={(row) => row.id}
          selection={
            selection && {
              selected: selection.selected,
              onToggle: toggle,
              label: labels.select,
              rowLabel: selection.rowLabel,
            }
          }
        />
      ) : total > 0 ? (
        <EmptyState
          icon={SearchZoomOut1}
          title={labels.noResultsTitle}
          description={labels.noResultsBody}
          className="py-20"
          action={
            <Button variant="outline" className="rounded-xl" onClick={onClearFilters}>
              {labels.clearFilters}
            </Button>
          }
        />
      ) : (
        <EmptyState
          icon={empty.icon}
          title={empty.title}
          description={empty.body}
          className="py-20"
        />
      )}
      {selection && selection.selected.size > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-accent-text px-4 py-2">
          <span className="pe-2 text-mini font-medium text-accent-text" aria-live="polite">
            {labels.selected(selection.selected.size)}
          </span>
          {selection.actions}
          <Button
            variant="quiet"
            size="sm"
            className="ms-auto"
            onClick={() => selection.onChange(new Set())}
          >
            {labels.clearSelection}
          </Button>
        </div>
      )}
      {page.pageCount > 1 && (
        <TableFooter
          previousLabel={labels.previous}
          nextLabel={labels.next}
          page={page.page}
          pageCount={page.pageCount}
          onPageChange={onPageChange}
        >
          {labels.showing({
            from: formatNumber(page.from),
            to: formatNumber(page.to),
            total: formatNumber(found.length),
          })}
        </TableFooter>
      )}
    </SectionCard>
  );
}

/** Look of the buttons that act on the ticked rows. */
export const bulkButton = { variant: "outline", size: "sm", className: "rounded-full" } as const;
