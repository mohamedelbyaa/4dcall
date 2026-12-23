"use client";

import { useTranslations } from "next-intl";
import { createElement, useState } from "react";
import { toast } from "sonner";
import { ActionToast } from "@/components/shared/action-toast";
import { canView } from "../lib/access";
import { useTicketsStore } from "../lib/tickets-store";
import type { Ticket, TicketChange, TicketDetailData, TicketsContext } from "../lib/types";
import { addTicketNote, recordReply, updateTicket } from "../services/tickets";

/** The page's ticket with this session's changes; null when it doesn't exist or isn't visible. */
export function useTicket(data?: TicketDetailData): Ticket | null {
  const saved = useTicketsStore((s) => (data ? s.tickets[data.id] : undefined));
  if (!data || data.access === "none") return null;
  const ticket = saved ?? data.ticket;
  return ticket && canView(data.viewer, ticket) ? ticket : null;
}

/** Runs a write and says so when it fails. Resolves to whether it was saved. */
export function useSave() {
  const common = useTranslations("Common");
  return async (save: () => Promise<unknown>) => {
    try {
      await save();
      return true;
    } catch {
      toast.custom(() => createElement(ActionToast, { title: common("failed") }));
      return false;
    }
  };
}

/** The writes of the ticket page, one at a time. Each resolves to whether it was saved. */
export function useTicketActions(ticket: Ticket, context: TicketsContext) {
  const save = useSave();
  const [busy, setBusy] = useState(false);

  const run = async (write: () => Promise<unknown>) => {
    setBusy(true);
    const saved = await save(write);
    setBusy(false);
    return saved;
  };

  return {
    busy,
    change: (change: TicketChange) => run(() => updateTicket(ticket, change, context)),
    addNote: (text: string) => run(() => addTicketNote(ticket, text, context)),
    replySent: () => void recordReply(ticket, context),
  };
}
