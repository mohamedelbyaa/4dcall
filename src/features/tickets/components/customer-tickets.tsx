"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { SidebarSection } from "@/components/shared/sidebar-section";
import { Button } from "@/components/ui/button";
import { useCurrentConversation, type Conversation } from "@/features/chat-center";
import { Link } from "@/i18n/navigation";
import { useTickets } from "../hooks/use-tickets";
import { isDone } from "../lib/sla";
import type { Requester, Ticket, TicketsContext } from "../lib/types";
import { CreateTicketDialog } from "./create-ticket-dialog";
import { PriorityBadge, StatusBadge } from "./ticket-badges";

// The ticket parts of the Chat center and the contact profile. Each reads the customer on screen.

type Props = { data: TicketsContext & { tickets: Ticket[] } };

/** The customer's tickets: open ones first, newest first. */
function useCustomerTickets({ tickets, viewer }: Props["data"]) {
  const { id } = useCurrentConversation();
  return useTickets(tickets, viewer)
    .filter((t) => t.requester.conversationId === id)
    .sort(
      (a, b) =>
        Number(isDone(a.status)) - Number(isDone(b.status)) ||
        b.createdAt.localeCompare(a.createdAt),
    );
}

const requesterOf = (c: Conversation): Requester => ({
  conversationId: c.id,
  name: c.name,
  company: c.company,
  role: c.contact.role,
  phone: c.phone || null,
  email: c.contact.email,
  channels: c.channels,
});

/** Section of the customer sidebar. */
export function CustomerTickets({ data }: Props) {
  const t = useTranslations("Tickets");
  const requester = requesterOf(useCurrentConversation());
  const tickets = useCustomerTickets(data);
  const [creating, setCreating] = useState(false);
  return (
    <>
      <SidebarSection
        title={t("title")}
        addLabel={t("create.open")}
        onAdd={() => setCreating(true)}
        empty={tickets.length === 0 && t("customer.empty")}
      >
        <ul className="flex flex-col gap-1 pt-2">
          {tickets.map((k) => (
            <li key={k.id}>
              <Link
                href={`/tickets/${k.id}`}
                className="flex flex-col gap-1.5 rounded-2xl px-3 py-2.5 outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                <span className="flex items-center gap-1.5">
                  <bdi className="me-auto text-body-xxs font-semibold text-accent-text">{k.id}</bdi>
                  <PriorityBadge priority={k.priority} />
                  <StatusBadge status={k.status} />
                </span>
                <span className="truncate text-xs text-text-strong">
                  <bdi>{k.subject}</bdi>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </SidebarSection>
      {creating && (
        <CreateTicketDialog
          context={data}
          requester={requester}
          onClose={() => setCreating(false)}
        />
      )}
    </>
  );
}

/** Button of the thread header. */
export function CreateTicketButton({ data }: Props) {
  const t = useTranslations("Tickets");
  const requester = requesterOf(useCurrentConversation());
  const [creating, setCreating] = useState(false);
  return (
    <>
      <Button
        className="h-[33px] rounded-xl px-3 text-[13px] font-normal"
        onClick={() => setCreating(true)}
      >
        {t("create.open")}
      </Button>
      {creating && (
        <CreateTicketDialog
          context={data}
          requester={requester}
          onClose={() => setCreating(false)}
        />
      )}
    </>
  );
}

/** The customer's open ticket, in the line under their name. */
export function OpenTicketStatus({ data }: Props) {
  const t = useTranslations("Tickets");
  const open = useCustomerTickets(data).find((k) => !isDone(k.status));
  if (!open) return null;
  return (
    <>
      {" · "}
      <bdi>{open.id}</bdi> {t(`status.${open.status}`)}
    </>
  );
}
