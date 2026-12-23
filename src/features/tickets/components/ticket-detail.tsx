"use client";

import { useTranslations } from "next-intl";
import { Ticket as TicketIcon } from "@/components/icons";
import { BackButton } from "@/components/shared/back-button";
import { EmptyState } from "@/components/shared/empty-state";
import { NoAccess } from "@/components/shared/no-access";
import { Button } from "@/components/ui/button";
import { useDirection } from "@/components/ui/direction";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LinkedConversation } from "@/features/chat-center";
import { Link } from "@/i18n/navigation";
import { useTicket, useTicketActions } from "../hooks/use-ticket";
import { useTicketListHref } from "../hooks/use-tickets";
import { assignable, canEdit } from "../lib/access";
import { isDone } from "../lib/sla";
import { NOBODY } from "../lib/tickets";
import type { Ticket, TicketDetailData } from "../lib/types";
import { TicketSidebar } from "./ticket-sidebar";

type Allowed = Exclude<TicketDetailData, { access: "none" }>;

/** One ticket (6.2, Figma 2527:56505): the customer's conversation and the ticket's sidebar. */
export function TicketDetail({ data }: { data: TicketDetailData }) {
  const t = useTranslations("Tickets");
  const listHref = useTicketListHref();
  const ticket = useTicket(data);
  if (data.access === "none")
    return <NoAccess title={t("noAccess.title")} body={t("noAccess.body")} />;
  if (!ticket)
    return (
      <EmptyState
        icon={TicketIcon}
        title={t("detail.notFoundTitle")}
        description={t("detail.notFoundBody")}
        className="rounded-[32px] bg-surface"
        action={
          <Button asChild variant="outline" className="rounded-xl">
            <Link href={listHref}>{t("detail.back")}</Link>
          </Button>
        }
      />
    );
  return <TicketView key={ticket.id} ticket={ticket} data={data} />;
}

function TicketView({ ticket, data }: { ticket: Ticket; data: Allowed }) {
  const t = useTranslations("Tickets");
  const actions = useTicketActions(ticket, data);
  const editable = canEdit(data.viewer, ticket);
  const { conversationId, name } = ticket.requester;

  return (
    <LinkedConversation
      key={conversationId}
      id={conversationId}
      name={name}
      messages={data.messages}
      header={<TicketHeader ticket={ticket} data={data} actions={actions} editable={editable} />}
      sidebar={<TicketSidebar ticket={ticket} data={data} actions={actions} editable={editable} />}
      readOnlyNote={
        !editable
          ? t("detail.readOnly")
          : ticket.status === "closed"
            ? t("detail.closed")
            : undefined
      }
      onReplySent={actions.replySent}
    />
  );
}

export interface TicketPartProps {
  ticket: Ticket;
  data: Allowed;
  actions: ReturnType<typeof useTicketActions>;
  /** This user may change the ticket. */
  editable: boolean;
}

function TicketHeader({ ticket, data, actions, editable }: TicketPartProps) {
  const t = useTranslations("Tickets");
  const dir = useDirection();
  const listHref = useTicketListHref();
  const { viewer, agents } = data;
  const assignee = agents.find((a) => a.id === ticket.assigneeId);
  const choices = assignable(viewer, agents);
  const done = isDone(ticket.status);

  return (
    <header className="flex items-center gap-3 border-b border-line p-4">
      <BackButton href={listHref} label={t("detail.back")} />
      <div className="min-w-0 flex-1">
        <h2 className="truncate font-sans text-base font-semibold" title={ticket.subject}>
          <bdi>{ticket.subject}</bdi>
        </h2>
        <p className="truncate text-micro text-text-muted">
          <bdi>{ticket.requester.name}</bdi> · {t(`channel.${ticket.channel}`)}
        </p>
      </div>
      <Select
        value={ticket.assigneeId ?? NOBODY}
        onValueChange={(v) => actions.change({ assigneeId: v === NOBODY ? null : v })}
        disabled={!editable || actions.busy}
      >
        <SelectTrigger
          size="sm"
          aria-label={t("detail.assignTo")}
          className="max-w-44 rounded-xl border-line-strong bg-surface text-[13px] shadow-none"
        >
          <SelectValue>{assignee?.name ?? t("unassigned")}</SelectValue>
        </SelectTrigger>
        <SelectContent dir={dir} position="popper" align="end">
          <SelectItem value={NOBODY}>{t("unassigned")}</SelectItem>
          {/* Someone outside this user's team stays readable, but can't be picked again. */}
          {assignee && !choices.includes(assignee) && (
            <SelectItem value={assignee.id} disabled>
              {assignee.name}
            </SelectItem>
          )}
          {choices.map((a) => (
            <SelectItem key={a.id} value={a.id}>
              {a.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {editable && (
        <Button
          variant={done ? "outline" : "default"}
          className="h-[33px] rounded-xl px-3 text-[13px]"
          disabled={actions.busy}
          onClick={() => actions.change({ status: done ? "open" : "resolved" })}
        >
          {t(done ? "detail.reopen" : "detail.resolve")}
        </Button>
      )}
    </header>
  );
}
