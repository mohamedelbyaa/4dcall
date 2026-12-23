"use client";

import { useDraggable } from "@dnd-kit/core";
import { useTranslations } from "next-intl";
import { Calendar, MessageText, More, User } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDirection } from "@/components/ui/direction";
import { InitialsAvatar } from "@/components/ui/initials-avatar";
import { Link } from "@/i18n/navigation";
import { formatNumber } from "@/lib/format";
import { initialsOf } from "@/lib/initials";
import { cn } from "@/lib/utils";
import { slaOf } from "../lib/sla";
import type { BoardColumn } from "../lib/tickets";
import type { Priority, Ticket } from "../lib/types";
import { slaBadge, useSlaText } from "./ticket-badges";

const tag = "rounded-[4px] border-transparent px-2 text-[10px] leading-[15px] font-bold uppercase";
const priorityTag: Record<Priority, string> = {
  urgent: "bg-negative-bg text-negative",
  high: "bg-negative-bg text-negative",
  normal: "bg-field text-text-muted dark:bg-surface-muted",
  low: "bg-link/10 text-link",
};

interface CardProps {
  ticket: Ticket;
  /** Missing = nobody has it yet. */
  assignee?: string;
  now: number;
  when: (iso: string) => string;
}

/** A card on the board: drag it, or use its menu, to change the status. */
export function TicketCard({
  targets,
  busy,
  onMove,
  ...card
}: CardProps & {
  /** Where this user may move it; empty = it stays. */
  targets: BoardColumn[];
  busy: boolean;
  onMove: (to: BoardColumn) => void;
}) {
  const t = useTranslations("Tickets");
  const dir = useDirection();
  const { ticket } = card;
  const fixed = busy || targets.length === 0;
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: ticket.id, disabled: fixed });

  return (
    <li
      ref={setNodeRef}
      {...listeners}
      aria-busy={busy || undefined}
      className={cn("group relative", !fixed && "cursor-grab", isDragging && "opacity-40")}
    >
      <CardFace {...card} />
      {!fixed && (
        // The keyboard's way to do what dragging does.
        <DropdownMenu dir={dir}>
          <DropdownMenuTrigger
            aria-label={t("board.move", { id: ticket.id })}
            // A press here opens the menu; it must not start a drag.
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            className="absolute end-3 top-3 flex size-7 items-center justify-center rounded-full bg-surface text-text-muted opacity-0 outline-none group-hover:opacity-100 hover:text-text-strong focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring/50 data-[state=open]:opacity-100 pointer-coarse:opacity-100"
          >
            <More className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{t("board.moveTo")}</DropdownMenuLabel>
            {targets.map((c) => (
              <DropdownMenuItem key={c} onSelect={() => onMove(c)}>
                {t(`board.columns.${c}`)}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </li>
  );
}

/** What the card looks like, also under the pointer while it is dragged (Figma 2572:183994). */
export function CardFace({ ticket, assignee, now, when }: CardProps) {
  const t = useTranslations("Tickets");
  const slaText = useSlaText();
  const sla = slaOf(ticket, now);
  const late = sla.state === "atRisk" || sla.state === "overdue";
  const meta = "flex items-center gap-1 text-mini text-text-muted";

  return (
    <div className="flex flex-col rounded-[20px] border border-line bg-surface p-4 shadow-xs">
      <div className="flex flex-wrap items-center gap-2 pe-6">
        <Badge className={cn(tag, priorityTag[ticket.priority])}>
          {t(`priority.${ticket.priority}`)}
        </Badge>
        {late && (
          <Badge variant={slaBadge[sla.state]} className={cn(tag, "normal-case")}>
            {slaText(sla)}
          </Badge>
        )}
      </div>
      <h3 className="pt-2">
        {/* The link covers the whole card. */}
        <Link
          href={`/tickets/${ticket.id}`}
          draggable={false}
          className="line-clamp-2 text-sm font-medium text-text-strong outline-none after:absolute after:inset-0 after:rounded-[20px] focus-visible:after:ring-2 focus-visible:after:ring-ring/50"
        >
          <bdi>{ticket.subject}</bdi>
        </Link>
      </h3>
      <p className="truncate pt-1 text-micro text-text-muted">
        <bdi>{ticket.id}</bdi> · <bdi>{ticket.requester.name}</bdi>
      </p>
      {ticket.description && (
        <p dir="auto" className="line-clamp-2 pt-1 text-mini text-text-muted">
          {ticket.description}
        </p>
      )}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
        <span className="flex min-w-0 items-center gap-2 text-mini">
          {assignee ? (
            <InitialsAvatar initials={initialsOf(assignee)} className="size-6 text-[10px]" />
          ) : (
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-muted text-text-muted">
              <User className="size-3" />
            </span>
          )}
          <span dir="auto" className={cn("truncate", !assignee && "text-text-muted")}>
            {assignee ? <bdi>{assignee}</bdi> : t("unassigned")}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-3">
          <span className={meta} title={t("notes.title")}>
            <MessageText className="size-3" />
            <span className="sr-only">{t("notes.title")}</span>
            <span className="tabular-nums">{formatNumber(ticket.notes.length)}</span>
          </span>
          <span className={meta} title={t("fields.updated")}>
            <Calendar className="size-3" />
            <span className="sr-only">{t("fields.updated")}</span>
            <span className="tabular-nums">{when(ticket.updatedAt)}</span>
          </span>
        </span>
      </div>
    </div>
  );
}
