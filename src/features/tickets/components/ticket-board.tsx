"use client";

import {
  DndContext,
  DragOverlay,
  MouseSensor,
  pointerWithin,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Add, SearchZoomOut1, Ticket as TicketIcon } from "@/components/icons";
import { EmptyState } from "@/components/shared/empty-state";
import { FilterBar } from "@/components/shared/filter-bar";
import { Button } from "@/components/ui/button";
import { useListLabels } from "@/hooks/use-list-labels";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useMoveTicket } from "../hooks/use-move-ticket";
import type { useTicketList } from "../hooks/use-tickets";
import { useWhen } from "../hooks/use-when";
import { canEdit } from "../lib/access";
import { boardColumns, columnOf, moveTargets, statusOf, type BoardColumn } from "../lib/tickets";
import { priorities, type TicketsContext, type TicketStatus } from "../lib/types";
import { AssigneeFilter } from "./assignee-filter";
import { CardFace, TicketCard } from "./ticket-card";

/** Tickets as a board, a column per status (6.1b, US-403; Figma 2572:183903). */
export function TicketBoard({
  context,
  list,
  now,
  onCreate,
}: {
  context: TicketsContext;
  list: ReturnType<typeof useTicketList>;
  now: number;
  onCreate: (status: TicketStatus) => void;
}) {
  const t = useTranslations("Tickets");
  const labels = useListLabels();
  const when = useWhen(now, context.timeZone);
  const { query, setFilters } = list;
  const { move, isMoving, withMoves } = useMoveTicket(context);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [said, setSaid] = useState("");
  const sensors = useSensors(
    // A click still opens the ticket; on touch, a short hold tells a drag from a scroll.
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
  );

  const tickets = withMoves(list.found);
  const dragged = tickets.find((k) => k.id === draggedId);
  const targetsOf = (k: (typeof tickets)[number]) =>
    canEdit(context.viewer, k) ? moveTargets(k.status) : [];
  const nameOf = (id: string | null) => context.agents.find((a) => a.id === id)?.name;

  const moveTo = async (id: string, to: BoardColumn) => {
    const ticket = list.found.find((k) => k.id === id);
    if (!ticket || !targetsOf(ticket).includes(to)) return;
    if (await move(ticket, statusOf(to)))
      setSaid(t("board.moved", { id, column: t(`board.columns.${to}`) }));
  };

  return (
    <section
      aria-label={t("title")}
      className="flex min-w-0 flex-1 flex-col rounded-[36px] bg-surface"
    >
      <FilterBar
        variant="outline"
        className="border-b border-line px-5 py-4 sm:px-8"
        search={{ label: t("list.search"), value: query.q, onChange: (q) => setFilters({ q }) }}
        selects={[
          {
            key: "sort",
            label: t("board.sort"),
            allLabel: t("board.sortActivity"),
            value: query.sort,
            options: [{ value: "sla", label: t("board.sortSla") }],
            onChange: (v) => list.setSort(v === "sla" ? v : null),
          },
          {
            key: "priority",
            label: t("fields.priority"),
            allLabel: t("list.allPriorities"),
            value: query.priority,
            options: priorities.map((v) => ({ value: v, label: t(`priority.${v}`) })),
            onChange: (v) => setFilters({ priority: priorities.find((x) => x === v) ?? null }),
          },
        ]}
      >
        <AssigneeFilter
          agents={context.agents}
          value={query.assignee}
          onChange={(assignee) => setFilters({ assignee })}
        />
      </FilterBar>
      <p role="status" className="sr-only">
        {said}
      </p>
      {tickets.length === 0 ? (
        list.total > 0 ? (
          <EmptyState
            icon={SearchZoomOut1}
            title={labels.noResultsTitle}
            description={labels.noResultsBody}
            className="py-20"
            action={
              <Button variant="outline" className="rounded-xl" onClick={list.clearFilters}>
                {labels.clearFilters}
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={TicketIcon}
            title={t("list.empty")}
            description={t("list.emptyBody")}
            className="py-20"
          />
        )
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={pointerWithin}
          // dnd-kit speaks English on its own; the line above says it in the page's language.
          accessibility={{ announcements: silent, screenReaderInstructions: { draggable: "" } }}
          onDragStart={({ active }) => setDraggedId(String(active.id))}
          onDragCancel={() => setDraggedId(null)}
          onDragEnd={({ active, over }) => {
            setDraggedId(null);
            const to = boardColumns.find((c) => c === over?.id);
            if (to) void moveTo(String(active.id), to);
          }}
        >
          <div className="overflow-x-auto px-5 py-4 sm:px-8">
            <div className="grid min-h-[500px] min-w-[1180px] grid-cols-5 gap-2">
              {boardColumns.map((column) => {
                const cards = tickets.filter((k) => columnOf(k.status) === column);
                return (
                  <Column
                    key={column}
                    column={column}
                    count={cards.length}
                    blocked={
                      !!dragged &&
                      columnOf(dragged.status) !== column &&
                      !targetsOf(dragged).includes(column)
                    }
                    onCreate={column === "done" ? undefined : () => onCreate(column)}
                  >
                    {cards.map((k) => (
                      <TicketCard
                        key={k.id}
                        ticket={k}
                        assignee={nameOf(k.assigneeId)}
                        now={now}
                        when={when}
                        targets={targetsOf(k)}
                        busy={isMoving(k.id)}
                        onMove={(to) => void moveTo(k.id, to)}
                      />
                    ))}
                  </Column>
                );
              })}
            </div>
          </div>
          {dragged &&
            createPortal(
              <DragOverlay dropAnimation={null} className="cursor-grabbing">
                <CardFace
                  ticket={dragged}
                  assignee={nameOf(dragged.assigneeId)}
                  now={now}
                  when={when}
                />
              </DragOverlay>,
              document.body,
            )}
        </DndContext>
      )}
    </section>
  );
}

const nothing = () => undefined;
const silent = {
  onDragStart: nothing,
  onDragOver: nothing,
  onDragEnd: nothing,
  onDragCancel: nothing,
};

function Column({
  column,
  count,
  blocked,
  onCreate,
  children,
}: {
  column: BoardColumn;
  count: number;
  /** The dragged ticket can't go here. */
  blocked: boolean;
  /** Missing = a new ticket can't start here. */
  onCreate?: () => void;
  children: ReactNode;
}) {
  const t = useTranslations("Tickets");
  const { setNodeRef, isOver } = useDroppable({ id: column, disabled: blocked });
  const name = t(`board.columns.${column}`);
  return (
    <section
      ref={setNodeRef}
      aria-label={name}
      className={cn(
        "flex min-w-0 flex-col gap-3 rounded-[14px] bg-page/50 py-3 transition-[opacity,box-shadow]",
        blocked && "opacity-40",
        isOver && "bg-page ring-2 ring-ring/50",
      )}
    >
      <div className="flex h-7 items-center gap-2 px-1">
        <span className="size-3 shrink-0 rounded-full bg-line" />
        <h2 className="truncate text-base font-semibold">{name}</h2>
        <span className="rounded-full bg-line px-2 py-0.5 text-xs font-bold text-text-muted tabular-nums">
          {formatNumber(count)}
        </span>
        {onCreate && (
          <button
            type="button"
            aria-label={t("board.createIn", { column: name })}
            onClick={onCreate}
            className="ms-auto rounded-sm p-1 text-text-muted outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <Add className="size-4" />
          </button>
        )}
      </div>
      <ul className="flex flex-1 flex-col gap-3">{children}</ul>
    </section>
  );
}
