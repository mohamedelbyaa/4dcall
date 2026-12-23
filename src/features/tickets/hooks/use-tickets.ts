"use client";

import {
  createSerializer,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs";
import { useEffect, useMemo } from "react";
import { withSaved } from "@/lib/list";
import { createListHref } from "@/lib/list-href";
import { filterTickets, lateStates, teamKey, type TicketFilters } from "../lib/tickets";
import { slaOf } from "../lib/sla";
import { useTicketsStore } from "../lib/tickets-store";
import { priorities, ticketStatuses, type Ticket, type TicketViewer } from "../lib/types";
import { canView } from "../lib/access";

const params = {
  layout: parseAsStringLiteral(["board"]),
  /** Board only. */
  sort: parseAsStringLiteral(["sla"]),
  q: parseAsString.withDefault(""),
  status: parseAsStringLiteral(ticketStatuses),
  priority: parseAsStringLiteral(priorities),
  category: parseAsString,
  assignee: parseAsString,
  sla: parseAsStringLiteral(lateStates),
  page: parseAsInteger.withDefault(1),
};

const toQueryString = createSerializer(params);

export const { useListQuery: useTicketQuery, useListHref: useTicketListHref } =
  createListHref("/tickets");

/** The server's tickets with this session's changes, still limited to what the user may see. */
export function useTickets(serverTickets: Ticket[], viewer: TicketViewer): Ticket[] {
  const saved = useTicketsStore((s) => s.tickets);
  return useMemo(
    () => withSaved(serverTickets, saved).filter((t) => canView(viewer, t)),
    [serverTickets, saved, viewer],
  );
}

/** Layout, filters and page live in the URL. With the real API the server filters; only this changes. */
export function useTicketList(serverTickets: Ticket[], viewer: TicketViewer, now: number) {
  const [query, setQuery] = useQueryStates(params);
  const tickets = useTickets(serverTickets, viewer);
  const board = query.layout === "board";
  const found = useMemo(
    () => filterTickets(tickets, query, now, board ? (query.sort ?? "activity") : "sla"),
    [tickets, query, now, board],
  );

  // The ticket page links back to this list.
  useEffect(() => useTicketQuery.setState({ query: toQueryString(query) }), [query]);

  return {
    query,
    board,
    total: tickets.length,
    found,
    overdue: tickets.filter((t) => slaOf(t, now).state === "overdue").length,
    /** The board has no filter for these, so they don't come along. */
    setLayout: (layout: "board" | null) =>
      setQuery((q) => ({
        layout,
        status: null,
        category: null,
        sla: null,
        assignee: q.assignee === teamKey(viewer.team) ? null : q.assignee,
        page: null,
      })),
    setSort: (sort: "sla" | null) => setQuery({ sort }),
    /** A new filter starts from the first page. */
    setFilters: (patch: Partial<TicketFilters>) => setQuery({ ...patch, page: null }),
    clearFilters: () => setQuery({ ...none, page: null }),
    setPage: (page: number) => setQuery({ page }),
  };
}

const none = { q: null, status: null, priority: null, category: null, assignee: null, sla: null };
