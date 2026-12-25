"use client";

import { useTranslations } from "next-intl";
import { Activity, Call, Message, Ticket as TicketIcon } from "@/components/icons";
import { CardLink } from "@/components/shared/card-link";
import { DataTable, type Column } from "@/components/shared/data-table";
import { DividedList } from "@/components/shared/divided-list";
import { EmptyLine } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InitialsAvatar } from "@/components/ui/initials-avatar";
import { PriorityBadge, SlaBadge, slaOf, type Ticket } from "@/features/tickets";
import { useStartCall } from "@/features/voice-telephony";
import { useNow } from "@/hooks/use-now";
import { useUnits } from "@/hooks/use-units";
import { Link } from "@/i18n/navigation";
import { daysAgo, formatDuration, formatNumber, formatTime } from "@/lib/format";
import { initialsOf } from "@/lib/initials";
import { formatPhone } from "@/lib/phone";
import type { AgentHomeData, CallToReturn } from "../../lib/types";

const action = "h-10 rounded-xl px-4";
const MINUTE = 60_000;

/** 2.3 Agent home (Figma 628:68197): only the agent's own work. */
export function AgentHome({ data }: { data: AgentHomeData }) {
  const t = useTranslations("Home.agent");
  const channels = useTranslations("Agents.channels");
  const units = useUnits();
  const startCall = useStartCall();
  const now = useNow(data.now);
  const { waiting, toReturn, tickets, handled, summaries, timeZone } = data;

  const since = (iso: string) =>
    units.minutes(Math.max(0, Math.floor((now - Date.parse(iso)) / MINUTE)));
  const count = (kind: CallToReturn["kind"]) => toReturn.filter((c) => c.kind === kind).length;
  const slas = tickets.map((ticket) => slaOf(ticket, now));
  const dueToday = slas.filter(
    (s) => s.left > 0 && daysAgo(s.due, new Date(now), timeZone) === 0,
  ).length;
  const late = slas.filter((s) => s.state === "overdue").length;

  const text = "text-mini text-text-default";
  const columns: Column<Ticket>[] = [
    {
      key: "id",
      header: t("tickets.id"),
      cell: (ticket) => (
        <Link
          href={`/tickets/${ticket.id}`}
          className="text-mini font-medium text-text-strong outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring/50"
        >
          <bdi>{ticket.id}</bdi>
        </Link>
      ),
    },
    {
      key: "subject",
      header: t("tickets.subject"),
      className: `${text} max-w-48`,
      cell: (ticket) => <bdi className="block truncate">{ticket.subject}</bdi>,
    },
    {
      key: "contact",
      header: t("tickets.contact"),
      className: text,
      cell: (ticket) => <bdi>{ticket.requester.name}</bdi>,
    },
    {
      key: "priority",
      header: t("tickets.priority"),
      cell: (ticket) => <PriorityBadge priority={ticket.priority} />,
    },
    {
      key: "due",
      header: t("tickets.due"),
      className: "text-end",
      cell: (ticket) => <SlaBadge sla={slaOf(ticket, now)} />,
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("title", { name: data.viewer.name.split(" ")[0] })}
        subtitle={t("subtitle", {
          team: data.viewer.team ?? "",
          time: formatTime(data.signedInAt, timeZone),
        })}
        actions={
          <>
            <Button asChild variant="outline" className={action}>
              <Link href="/tickets">{t("myTickets")}</Link>
            </Button>
            <Button asChild className={action}>
              <Link href="/chat">{t("openChat")}</Link>
            </Button>
          </>
        }
      />
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label={t("numbers")}>
        <StatCard
          label={t("stats.waiting")}
          value={formatNumber(waiting.length)}
          note={
            waiting.length
              ? t("stats.oldest", { time: since(waiting.map((w) => w.since).sort()[0]) })
              : t("stats.allDone")
          }
          tone={waiting.length ? "warning" : "positive"}
          icon={Message}
        />
        <StatCard
          label={t("stats.tickets")}
          value={formatNumber(tickets.length)}
          note={late ? t("stats.late", { count: late }) : t("stats.dueToday", { count: dueToday })}
          tone={late ? "negative" : "positive"}
          icon={TicketIcon}
        />
        <StatCard
          label={t("stats.toReturn")}
          value={formatNumber(toReturn.length)}
          note={t("stats.toReturnNote", {
            missed: count("missed"),
            voicemail: count("voicemail"),
          })}
          tone={toReturn.length ? "warning" : "positive"}
          icon={Call}
        />
        <StatCard
          label={t("stats.handled")}
          value={formatNumber(handled.calls + handled.chats)}
          note={t("stats.handledNote", {
            calls: handled.calls,
            chats: handled.chats,
            time: formatDuration(handled.handleTime),
          })}
          tone="positive"
          icon={Activity}
        />
      </ul>
      <div className="grid gap-3 lg:grid-cols-2">
        <SectionCard
          tour="conversations"
          title={t("waiting.title")}
          subtitle={t("waiting.subtitle")}
          action={<CardLink href="/chat">{t("openChat")}</CardLink>}
        >
          {waiting.length ? (
            <DividedList>
              {waiting.map((w) => {
                const left = Math.floor((Date.parse(w.due) - now) / MINUTE);
                return (
                  <li key={w.id} className="relative flex items-center gap-3 py-2.5">
                    <InitialsAvatar
                      initials={initialsOf(w.name)}
                      size="sm"
                      className="text-accent-text"
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <p className="truncate text-mini">
                        <Link
                          href="/chat"
                          className="font-medium text-text-strong outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring/50"
                        >
                          <bdi>{w.name}</bdi>
                        </Link>{" "}
                        <span className="text-text-muted">
                          {channels(w.channel)} · {since(w.since)}
                        </span>
                      </p>
                      <p className="truncate text-micro text-text-muted">
                        <bdi>{w.text}</bdi>
                      </p>
                    </div>
                    <Badge variant={left < 3 ? "negative" : left < 10 ? "warning" : "positive"}>
                      {left < 0
                        ? t("waiting.breached")
                        : t("waiting.due", { time: units.minutes(left) })}
                    </Badge>
                  </li>
                );
              })}
            </DividedList>
          ) : (
            <EmptyLine>{t("waiting.empty")}</EmptyLine>
          )}
        </SectionCard>
        <SectionCard title={t("return.title")} subtitle={t("return.subtitle")}>
          {toReturn.length ? (
            <DividedList>
              {toReturn.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5">
                  <span className="rounded-full bg-surface-muted p-2 text-text-muted">
                    <Call className="size-4" />
                  </span>
                  <div className="flex min-w-32 flex-1 flex-col gap-0.5 text-mini">
                    <p className="truncate font-medium text-text-strong">
                      {c.name ? <bdi>{c.name}</bdi> : <bdi dir="ltr">{formatPhone(c.phone)}</bdi>}
                    </p>
                    <p className="text-micro text-text-muted">
                      {formatTime(c.at, timeZone)}
                      {c.seconds !== undefined && ` · ${formatDuration(c.seconds)}`}
                    </p>
                  </div>
                  <Badge variant={c.kind === "missed" ? "negative" : "neutral"}>
                    {t(`return.kinds.${c.kind}`)}
                  </Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                    aria-label={t("return.callOf", { name: c.name ?? formatPhone(c.phone) })}
                    onClick={() =>
                      startCall({
                        name: c.name,
                        initials: c.name ? initialsOf(c.name) : "#",
                        phone: c.phone,
                      })
                    }
                  >
                    {t("return.call")}
                  </Button>
                </li>
              ))}
            </DividedList>
          ) : (
            <EmptyLine>{t("return.empty")}</EmptyLine>
          )}
        </SectionCard>
        <SectionCard
          title={t("tickets.title")}
          subtitle={t("tickets.subtitle")}
          action={<CardLink href="/tickets">{t("myTickets")}</CardLink>}
        >
          {tickets.length ? (
            <DataTable
              label={t("tickets.title")}
              columns={columns}
              rows={tickets.slice(0, 4)}
              rowKey={(ticket) => ticket.id}
            />
          ) : (
            <EmptyLine>{t("tickets.empty")}</EmptyLine>
          )}
        </SectionCard>
        <SectionCard title={t("summaries.title")} subtitle={t("summaries.subtitle")}>
          {summaries.length ? (
            <DividedList>
              {summaries.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 py-2.5 text-mini">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <p className="truncate font-medium text-text-strong">
                      {s.who.startsWith("+") ? (
                        <bdi dir="ltr">{formatPhone(s.who)}</bdi>
                      ) : (
                        <bdi>{s.who}</bdi>
                      )}
                    </p>
                    <p className="truncate text-micro text-text-muted">
                      {formatDuration(s.seconds)} · <bdi>{s.about}</bdi>
                    </p>
                  </div>
                  <Badge variant={s.ready ? "positive" : "warning"}>
                    {t(s.ready ? "summaries.ready" : "summaries.working")}
                  </Badge>
                </li>
              ))}
            </DividedList>
          ) : (
            <EmptyLine>{t("summaries.empty")}</EmptyLine>
          )}
        </SectionCard>
      </div>
    </div>
  );
}
