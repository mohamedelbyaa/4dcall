"use client";

import { useState } from "react";
import type { Ticket, TicketsContext, TicketStatus } from "../lib/types";
import { updateTicket } from "../services/tickets";
import { useSave } from "./use-ticket";

/** Moves tickets to another status. A card stays where it was dropped while it saves, and goes back if that fails. */
export function useMoveTicket(context: TicketsContext) {
  const save = useSave();
  const [moving, setMoving] = useState<Record<string, Pick<Ticket, "status" | "updatedAt">>>({});

  const move = async (ticket: Ticket, status: TicketStatus) => {
    setMoving((m) => ({ ...m, [ticket.id]: { status, updatedAt: new Date().toISOString() } }));
    const saved = await save(() => updateTicket(ticket, { status }, context));
    setMoving((m) => {
      const rest = { ...m };
      delete rest[ticket.id];
      return rest;
    });
    return saved;
  };

  return {
    move,
    isMoving: (id: string) => id in moving,
    withMoves: (tickets: Ticket[]) => tickets.map((t) => ({ ...t, ...moving[t.id] })),
  };
}
