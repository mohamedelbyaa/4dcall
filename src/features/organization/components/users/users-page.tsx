"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { ActionToast } from "@/components/shared/action-toast";
import { Add, Card, ExportIcon, Profile2User, Slash, Sms, UserAdd } from "@/components/icons";
import type { Column } from "@/components/shared/data-table";
import { ListCard } from "@/components/shared/list-card";
import { NoAccess } from "@/components/shared/no-access";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useListLabels } from "@/hooks/use-list-labels";
import { Link } from "@/i18n/navigation";
import { downloadCsv, toCsv } from "@/lib/csv";
import { formatAgo, formatDate, formatNumber } from "@/lib/format";
import { useStoredTeams } from "../../hooks/use-organization";
import { usePeopleList } from "../../hooks/use-people-list";
import { canEditPerson } from "../../lib/access";
import { peopleStats, seatsUsed } from "../../lib/people";
import {
  personStatuses,
  roles,
  type PeopleData,
  type Person,
  type PersonStatus,
  type Role,
} from "../../lib/types";
import { resendInvite, restorePerson } from "../../services/organization";
import { PersonName } from "../person-name";
import { EditPersonDialog } from "./edit-person-dialog";
import { InviteDialog } from "./invite-dialog";

const roleBadge = {
  owner: "positive",
  admin: "positive",
  supervisor: "warning",
  agent: "neutral",
} as const satisfies Record<Role, string>;

const statusBadge = {
  active: "positive",
  invited: "warning",
  deactivated: "negative",
} as const satisfies Record<PersonStatus, string>;

const action = "h-10 rounded-xl px-4";

/** 18.2 Users (Figma 628:60831). */
export function UsersPage({ data, tabs }: { data: PeopleData; tabs: ReactNode }) {
  const t = useTranslations("Organization.users");
  if (data.access === "none")
    return <NoAccess title={t("noAccess.title")} body={t("noAccess.body")} />;
  return <Users data={data} tabs={tabs} />;
}

function Users({ data, tabs }: { data: Exclude<PeopleData, { access: "none" }>; tabs: ReactNode }) {
  const t = useTranslations("Organization.users");
  const org = useTranslations("Organization");
  const common = useTranslations("Common");
  const locale = useLocale();
  const labels = useListLabels();
  const { query, people, found, setFilters, clearFilters, setPage } = usePeopleList(data.people);
  const teams = useStoredTeams([]).map((team) => team.name);
  const teamNames = [...new Set([...data.teams, ...teams])];
  const [dialog, setDialog] = useState<"invite" | Person | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const manage = data.access === "manage";
  const stats = peopleStats(people, data.now);
  const used = seatsUsed(people);
  const teamOf = (p: Person) => p.team ?? t("management");
  const date = (iso: string) => formatDate(iso, locale, data.timeZone);

  const run = async (person: Person, kind: "resend" | "restore") => {
    setBusy(person.id);
    try {
      const done =
        kind === "resend" ? await resendInvite(person.id) : await restorePerson(person.id);
      const full = done?.ok === false;
      toast.custom(() => (
        <ActionToast
          title={full ? t("noSeats") : t(`${kind}Done`)}
          body={full ? undefined : person.name}
        />
      ));
    } catch {
      toast.custom(() => <ActionToast title={common("failed")} />);
    } finally {
      setBusy(null);
    }
  };

  const exportCsv = () =>
    downloadCsv(
      `users_${new Date().toISOString().slice(0, 10)}.csv`,
      toCsv([
        [t("columns.name"), t("email"), t("columns.role"), t("columns.team"), t("columns.status")],
        ...found.map((p) => [
          p.name,
          p.email,
          org(`roles.names.${p.role}`),
          teamOf(p),
          t(`statuses.${p.status}`),
        ]),
      ]),
    );

  const text = "text-mini text-text-default";
  const columns: Column<Person>[] = [
    {
      key: "name",
      header: t("columns.name"),
      cell: (p) => <PersonName name={p.name} note={p.email} />,
    },
    {
      key: "role",
      header: t("columns.role"),
      cell: (p) => <Badge variant={roleBadge[p.role]}>{org(`roles.names.${p.role}`)}</Badge>,
    },
    {
      key: "team",
      header: t("columns.team"),
      className: text,
      cell: (p) => <bdi>{teamOf(p)}</bdi>,
    },
    {
      key: "status",
      header: t("columns.status"),
      cell: (p) => (
        <span className="flex items-center gap-2">
          <Badge variant={statusBadge[p.status]}>{t(`statuses.${p.status}`)}</Badge>
          {p.status !== "active" && p.statusAt && (
            <span className="text-micro text-text-muted">{date(p.statusAt)}</span>
          )}
        </span>
      ),
    },
    {
      key: "lastActive",
      header: t("columns.lastActive"),
      className: text,
      cell: (p) => (p.lastActiveAt ? formatAgo(p.lastActiveAt, data.now, locale) : t("never")),
    },
  ];
  if (manage)
    columns.push({
      key: "action",
      header: <span className="sr-only">{t("columns.action")}</span>,
      className: "text-end",
      cell: (p) => {
        if (!canEditPerson(data.viewer, p)) return null;
        const kind = p.status === "active" ? "edit" : p.status === "invited" ? "resend" : "restore";
        return (
          <span className="inline-flex gap-1">
            {kind !== "edit" && (
              <Button
                variant="quiet"
                size="sm"
                className="text-accent-text"
                disabled={busy === p.id}
                aria-label={t(`${kind}Of`, { name: p.name })}
                onClick={() => run(p, kind)}
              >
                {t(kind)}
              </Button>
            )}
            {kind !== "restore" && (
              <Button
                variant="quiet"
                size="sm"
                className="text-accent-text"
                aria-label={t("editOf", { name: p.name })}
                onClick={() => setDialog(p)}
              >
                {t("edit")}
              </Button>
            )}
          </span>
        );
      },
    });

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={org("title")}
        subtitle={t("subtitle", {
          count: stats.total,
          agents: stats.agents,
          supervisors: stats.supervisors,
          admins: stats.admins,
        })}
        actions={
          manage && (
            <>
              <Button
                variant="outline"
                className={action}
                disabled={found.length === 0}
                onClick={exportCsv}
              >
                <ExportIcon />
                {t("export")}
              </Button>
              <Button
                data-tour="invite-user"
                className={action}
                onClick={() => setDialog("invite")}
              >
                <Add />
                {t("invite.open")}
              </Button>
            </>
          )
        }
      />
      {tabs}
      <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4" aria-label={t("stats.label")}>
        <StatCard
          label={t("statuses.active")}
          value={formatNumber(stats.active)}
          note={t("stats.activeNote", { count: stats.thisWeek })}
          tone="positive"
          icon={Profile2User}
        />
        <StatCard
          label={t("statuses.invited")}
          value={formatNumber(stats.invited)}
          note={
            stats.oldestInvite === null
              ? t("stats.noInvites")
              : t("stats.oldestInvite", { days: stats.oldestInvite })
          }
          tone={stats.invited ? "warning" : "neutral"}
          icon={Sms}
        />
        <StatCard
          label={t("statuses.deactivated")}
          value={formatNumber(stats.deactivated)}
          note={t("stats.deactivatedNote")}
          tone="neutral"
          icon={Slash}
        />
        <StatCard
          label={t("stats.seats")}
          value={manage ? t("stats.seatsValue", { used, seats: data.seats }) : formatNumber(used)}
          note={
            manage
              ? t("stats.seatsNote", { pending: stats.invitedAgents, left: data.seats - used })
              : t("stats.seatsTeam")
          }
          tone={manage && used >= data.seats ? "negative" : "neutral"}
          icon={Card}
        />
      </ul>
      {manage && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-surface px-4 py-3">
          <p className="min-w-0 flex-1 text-mini text-text-default">{t("agentsNote")}</p>
          <Button asChild variant="outline" size="sm" className="rounded-lg">
            <Link href="/agents">{t("openAgents")}</Link>
          </Button>
        </div>
      )}
      <ListCard
        labels={labels}
        title={t("list.title")}
        subtitle={t("list.subtitle", { name: data.orgName })}
        search={{ label: t("list.search"), value: query.q, onChange: (q) => setFilters({ q }) }}
        selects={[
          {
            key: "role",
            label: t("columns.role"),
            allLabel: t("list.allRoles"),
            value: query.role,
            options: roles.map((v) => ({ value: v, label: org(`roles.names.${v}`) })),
            onChange: (v) => setFilters({ role: roles.find((x) => x === v) ?? null }),
          },
          {
            key: "team",
            label: t("columns.team"),
            allLabel: t("list.allTeams"),
            value: query.team,
            options: teamNames.map((v) => ({ value: v, label: v })),
            onChange: (team) => setFilters({ team }),
          },
          {
            key: "status",
            label: t("columns.status"),
            allLabel: t("list.allStatuses"),
            value: query.status,
            options: personStatuses.map((v) => ({ value: v, label: t(`statuses.${v}`) })),
            onChange: (v) => setFilters({ status: personStatuses.find((x) => x === v) ?? null }),
          },
        ]}
        columns={columns}
        total={people.length}
        found={found}
        page={query.page}
        onPageChange={setPage}
        onClearFilters={clearFilters}
        empty={{ icon: UserAdd, title: t("list.emptyTitle"), body: t("list.emptyBody") }}
      />
      {dialog === "invite" && (
        <InviteDialog
          teams={teamNames}
          seatsLeft={data.seats - used}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog && dialog !== "invite" && (
        <EditPersonDialog person={dialog} teams={teamNames} onClose={() => setDialog(null)} />
      )}
    </div>
  );
}
