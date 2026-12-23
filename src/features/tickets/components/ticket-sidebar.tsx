"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import {
  Buildings2,
  Calendar,
  Call,
  Copy,
  Headphone,
  Profile2User,
  Sms,
  TickCircle,
  User,
} from "@/components/icons";
import { DetailRow } from "@/components/shared/detail-row";
import { TextareaField } from "@/components/shared/form-field";
import { SelectField } from "@/components/shared/select-field";
import { SidebarSection } from "@/components/shared/sidebar-section";
import { Button } from "@/components/ui/button";
import { useStartCall } from "@/features/voice-telephony";
import { Link } from "@/i18n/navigation";
import { formatDate, formatTime } from "@/lib/format";
import { initialsOf } from "@/lib/initials";
import { formatPhone } from "@/lib/phone";
import { useNow } from "../hooks/use-now";
import { useWhen } from "../hooks/use-when";
import { slaOf } from "../lib/sla";
import { nextStatuses } from "../lib/tickets";
import { priorities, type Requester, type Ticket, type TicketEvent } from "../lib/types";
import type { TicketPartProps } from "./ticket-detail";
import { useSlaText } from "./ticket-badges";

/** The ticket's own facts, next to the customer's conversation. */
export function TicketSidebar({ ticket, data, actions, editable }: TicketPartProps) {
  const t = useTranslations("Tickets");
  const now = useNow(data.now);
  const when = useWhen(now, data.timeZone);
  const locked = !editable || actions.busy;

  return (
    <aside
      aria-label={t("detail.sidebar")}
      className="flex min-h-0 flex-col overflow-y-auto rounded-[20px] bg-surface px-5 pt-6 pb-6"
    >
      <TicketNumber id={ticket.id} />
      <SlaCard ticket={ticket} now={now} timeZone={data.timeZone} />

      <SidebarSection title={t("detail.properties")}>
        <div className="grid grid-cols-2 gap-3 pt-2">
          <SelectField
            label={t("fields.status")}
            value={ticket.status}
            disabled={locked}
            options={nextStatuses(ticket.status).map((v) => ({
              value: v,
              label: t(`status.${v}`),
            }))}
            onChange={(status) => actions.change({ status })}
          />
          <SelectField
            label={t("fields.priority")}
            value={ticket.priority}
            disabled={locked}
            options={priorities.map((v) => ({ value: v, label: t(`priority.${v}`) }))}
            onChange={(priority) => actions.change({ priority })}
          />
          <div className="col-span-2">
            <SelectField
              label={t("fields.category")}
              value={ticket.categoryId}
              disabled={locked}
              options={data.categories.map((c) => ({ value: c.id, label: c.name }))}
              onChange={(categoryId) => actions.change({ categoryId })}
            />
          </div>
        </div>
        <dl>
          <DetailRow icon={Profile2User} label={t("fields.team")} value={ticket.team} />
          <DetailRow
            icon={Headphone}
            label={t("fields.channel")}
            value={t(`channel.${ticket.channel}`)}
          />
          <DetailRow icon={Calendar} label={t("fields.created")} value={when(ticket.createdAt)} />
          <DetailRow icon={Calendar} label={t("fields.updated")} value={when(ticket.updatedAt)} />
        </dl>
      </SidebarSection>

      <SidebarSection
        title={t("fields.description")}
        empty={!ticket.description && t("detail.noDescription")}
      >
        <p
          dir="auto"
          className="pt-2 text-body-xxs leading-[1.6] break-words whitespace-pre-wrap text-text-strong"
        >
          {ticket.description}
        </p>
      </SidebarSection>

      <Customer requester={ticket.requester} />
      <Notes ticket={ticket} when={when} busy={actions.busy} onAdd={actions.addNote} />

      <SidebarSection title={t("detail.activity")}>
        <ul className="pt-1">
          {ticket.events.map((e) => (
            <li key={e.id} className="flex gap-3 pt-3">
              <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand" />
              <span className="min-w-0">
                <span className="block text-body-xxs leading-[1.6] font-medium text-text-strong">
                  <EventText event={e} data={data} />
                </span>
                <span className="block pt-1 text-xs text-text-muted">
                  {when(e.at)}
                  {e.by && (
                    <>
                      {" · "}
                      <bdi>{e.by}</bdi>
                    </>
                  )}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </SidebarSection>
    </aside>
  );
}

function TicketNumber({ id }: { id: string }) {
  const t = useTranslations("Tickets.detail");
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // The browser refused; the number is still there to select by hand.
    }
  };
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs text-text-muted">{t("number")}</p>
        <p className="font-heading text-h6 leading-tight font-semibold text-text-strong">
          <bdi>{id}</bdi>
        </p>
      </div>
      <Button variant="quiet" size="icon" aria-label={t("copy")} onClick={copy}>
        {copied ? <TickCircle className="size-5 text-positive" /> : <Copy className="size-5" />}
      </Button>
      <span role="status" className="sr-only">
        {copied && t("copied")}
      </span>
    </div>
  );
}

const ring = {
  onTrack: "text-positive",
  atRisk: "text-warning",
  overdue: "text-negative",
  paused: "text-text-subtle",
  met: "text-positive",
  missed: "text-negative",
} as const;
const RADIUS = 20;
const LENGTH = 2 * Math.PI * RADIUS;

/** The SLA clock: what it runs for, the time left, and when it is due. */
function SlaCard({ ticket, now, timeZone }: { ticket: Ticket; now: number; timeZone: string }) {
  const t = useTranslations("Tickets.sla");
  const locale = useLocale();
  const text = useSlaText();
  const sla = slaOf(ticket, now);
  return (
    <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line p-3">
      <span className="relative flex size-12 shrink-0 items-center justify-center">
        <svg viewBox="0 0 48 48" aria-hidden className="absolute inset-0 -rotate-90 fill-none">
          <circle cx="24" cy="24" r={RADIUS} strokeWidth="4" className="stroke-line" />
          <circle
            cx="24"
            cy="24"
            r={RADIUS}
            strokeWidth="4"
            strokeLinecap="round"
            stroke="currentColor"
            strokeDasharray={LENGTH}
            strokeDashoffset={LENGTH * (1 - sla.percent / 100)}
            className={sla.percent === 0 ? "hidden" : ring[sla.state]}
          />
        </svg>
        <span className="text-micro font-semibold text-text-strong tabular-nums" dir="ltr">
          {sla.percent}%
        </span>
      </span>
      <div className="min-w-0">
        <p className="text-micro text-text-muted">{t(`target.${sla.target}`)}</p>
        <p className="text-sm font-semibold text-text-strong">{text(sla)}</p>
        {sla.state !== "paused" && (
          <p className="text-micro text-text-muted">
            {t("due", {
              date: formatDate(sla.due, locale, timeZone),
              time: formatTime(sla.due, timeZone),
            })}
          </p>
        )}
      </div>
    </div>
  );
}

function Customer({ requester: r }: { requester: Requester }) {
  const t = useTranslations("Tickets");
  const startCall = useStartCall();
  const { phone } = r;
  const link =
    "rounded-sm text-accent-text outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50";
  return (
    <SidebarSection title={t("fields.customer")}>
      <dl>
        <DetailRow
          icon={User}
          label={t("fields.name")}
          value={
            r.contactId ? (
              <Link href={`/contacts/${r.contactId}`} className={link}>
                {r.name}
              </Link>
            ) : (
              r.name
            )
          }
        />
        <DetailRow icon={Buildings2} label={t("fields.company")} value={r.company} />
        <DetailRow
          icon={Call}
          label={t("fields.phone")}
          value={
            phone && (
              <button
                type="button"
                aria-label={t("detail.call", { name: r.name })}
                className={link}
                onClick={() => startCall({ name: r.name, initials: initialsOf(r.name), phone })}
              >
                {formatPhone(phone)}
              </button>
            )
          }
        />
        <DetailRow icon={Sms} label={t("fields.email")} value={r.email} />
      </dl>
    </SidebarSection>
  );
}

/** Notes only the team sees. Everyone who can see the ticket can add one. */
function Notes({
  ticket,
  when,
  busy,
  onAdd,
}: {
  ticket: Ticket;
  when: (iso: string) => string;
  busy: boolean;
  onAdd: (text: string) => Promise<boolean>;
}) {
  const t = useTranslations("Tickets.notes");
  const common = useTranslations("Common");
  const [draft, setDraft] = useState<string | null>(null);
  const writing = draft !== null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (draft?.trim() && (await onAdd(draft.trim()))) setDraft(null);
  };

  return (
    <SidebarSection
      title={t("title")}
      addLabel={t("add")}
      onAdd={() => setDraft((d) => d ?? "")}
      empty={!writing && ticket.notes.length === 0 && t("empty")}
    >
      {writing && (
        <form onSubmit={submit} className="flex flex-col gap-2 pt-3">
          <TextareaField
            label={t("label")}
            value={draft}
            maxLength={2000}
            dir="auto"
            autoFocus
            onChange={(e) => setDraft(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={() => setDraft(null)}
            >
              {common("cancel")}
            </Button>
            <Button type="submit" size="sm" disabled={busy || !draft.trim()}>
              {busy ? common("saving") : t("save")}
            </Button>
          </div>
        </form>
      )}
      <ul className="flex flex-col gap-2 pt-3">
        {ticket.notes.map((n) => (
          <li key={n.id} className="rounded-2xl bg-surface-muted p-3">
            <p
              dir="auto"
              className="text-body-xxs leading-[1.6] break-words whitespace-pre-wrap text-text-strong"
            >
              {n.text}
            </p>
            <p className="pt-1 text-xs text-text-muted">
              {when(n.at)} · <bdi>{n.by}</bdi>
            </p>
          </li>
        ))}
      </ul>
    </SidebarSection>
  );
}

function EventText({
  event: e,
  data: { agents, categories },
}: {
  event: TicketEvent;
  data: TicketPartProps["data"];
}) {
  const t = useTranslations("Tickets");
  const bdi = (chunks: React.ReactNode) => <bdi>{chunks}</bdi>;
  switch (e.kind) {
    case "created":
    case "replied":
      return t(`events.${e.kind}`);
    case "status":
      return t("events.status", { to: t(`status.${e.to}`) });
    case "priority":
      return t("events.priority", { to: t(`priority.${e.to}`) });
    case "category":
      return t.rich("events.category", {
        to: categories.find((c) => c.id === e.to)?.name ?? "",
        bdi,
      });
    case "assigned": {
      const agent = agents.find((a) => a.id === e.to);
      return agent ? t.rich("events.assigned", { to: agent.name, bdi }) : t("events.unassigned");
    }
  }
}
