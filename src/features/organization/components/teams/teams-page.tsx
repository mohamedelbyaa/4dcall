"use client";

import { useTranslations } from "next-intl";
import { parseAsString, useQueryStates } from "nuqs";
import { useState, type ReactNode } from "react";
import { Add, People, SearchZoomOut1 } from "@/components/icons";
import { EmptyState } from "@/components/shared/empty-state";
import { FilterBar } from "@/components/shared/filter-bar";
import { NoAccess } from "@/components/shared/no-access";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InitialsAvatar } from "@/components/ui/initials-avatar";
import { Link } from "@/i18n/navigation";
import { initialsOf } from "@/lib/initials";
import { cn } from "@/lib/utils";
import {
  useStoredDepartments,
  useStoredPeople,
  useStoredTeams,
} from "../../hooks/use-organization";
import { groupTeams, type TeamCard as TeamCardData } from "../../lib/people";
import type { TeamsData } from "../../lib/types";
import { DepartmentsDialog } from "./departments-dialog";
import { TeamDialog } from "./team-dialog";

/** Faces shown before "+N". */
const FACES = 4;
const linkButton =
  "rounded-sm text-mini font-medium text-accent-text outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50";

/** 18.3 Teams (Figma 628:61075). */
export function TeamsPage({ data, tabs }: { data: TeamsData; tabs: ReactNode }) {
  const t = useTranslations("Organization.teams");
  if (data.access === "none")
    return <NoAccess title={t("noAccess.title")} body={t("noAccess.body")} />;
  return <Teams data={data} tabs={tabs} />;
}

type Open = { kind: "departments" } | { kind: "team"; id: string | null; departmentId?: string };

function Teams({ data, tabs }: { data: Exclude<TeamsData, { access: "none" }>; tabs: ReactNode }) {
  const t = useTranslations("Organization.teams");
  const org = useTranslations("Organization");
  const list = useTranslations("Common.list");
  const [query, setQuery] = useQueryStates({
    q: parseAsString.withDefault(""),
    department: parseAsString,
  });
  const teams = useStoredTeams(data.teams);
  const departments = useStoredDepartments(data.departments);
  const people = useStoredPeople(data.people);
  const [open, setOpen] = useState<Open | null>(null);

  const manage = data.access === "manage";
  const groups = groupTeams({ teams, departments, people, queues: data.queues }, data.now, query);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={org("title")}
        subtitle={t("subtitle", { teams: teams.length, departments: departments.length })}
        actions={
          manage && (
            <Button
              className="h-10 rounded-xl px-4"
              onClick={() => setOpen({ kind: "team", id: null })}
            >
              <Add />
              {t("add")}
            </Button>
          )
        }
      />
      {tabs}
      <FilterBar
        variant="outline"
        search={{ label: t("search"), value: query.q, onChange: (q) => setQuery({ q }) }}
        selects={[
          {
            key: "department",
            label: t("department"),
            allLabel: t("allDepartments"),
            value: query.department,
            options: departments.map((d) => ({ value: d.id, label: d.name })),
            onChange: (department) => setQuery({ department }),
          },
        ]}
      >
        {manage && (
          <Button
            variant="quiet"
            className="h-10 text-accent-text"
            onClick={() => setOpen({ kind: "departments" })}
          >
            {t("departments.open")}
          </Button>
        )}
      </FilterBar>
      {groups.length === 0 && (
        <EmptyState
          icon={teams.length ? SearchZoomOut1 : People}
          title={teams.length ? list("noResultsTitle") : t("emptyTitle")}
          description={teams.length ? list("noResultsBody") : t("emptyBody")}
          className="rounded-[32px] bg-surface py-20"
          action={
            teams.length > 0 && (
              <Button variant="outline" className="rounded-xl" onClick={() => setQuery(null)}>
                {list("clearFilters")}
              </Button>
            )
          }
        />
      )}
      {groups.map(({ department, teams: cards, agents }) => (
        <section key={department.id} aria-labelledby={`d-${department.id}`}>
          <div className="mb-3 flex flex-wrap items-baseline gap-2">
            <h2 id={`d-${department.id}`} className="text-h8 font-semibold">
              <bdi>{department.name}</bdi>
            </h2>
            <p className="text-mini text-text-muted">
              {t("departmentLine", { teams: cards.length, agents })}
            </p>
          </div>
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {cards.map((team) => (
              <TeamCard
                key={team.id}
                team={team}
                onOpen={manage ? () => setOpen({ kind: "team", id: team.id }) : undefined}
              />
            ))}
            {manage && !query.q && (
              <li className="flex">
                <button
                  type="button"
                  className="flex min-h-40 w-full flex-col items-center justify-center gap-1.5 rounded-3xl border border-dashed border-line-strong p-5 outline-none hover:bg-surface focus-visible:ring-2 focus-visible:ring-ring/50"
                  onClick={() => setOpen({ kind: "team", id: null, departmentId: department.id })}
                >
                  <span className="text-mini font-medium text-text-strong">
                    {t("addIn", { name: department.name })}
                  </span>
                  <span className="text-micro text-text-muted">{t("addHint")}</span>
                </button>
              </li>
            )}
          </ul>
        </section>
      ))}
      {open?.kind === "team" && (
        <TeamDialog
          team={teams.find((team) => team.id === open.id) ?? null}
          departmentId={open.departmentId}
          departments={departments}
          supervisors={people.filter((p) => p.role === "supervisor" && p.status === "active")}
          onClose={() => setOpen(null)}
        />
      )}
      {open?.kind === "departments" && (
        <DepartmentsDialog departments={departments} onClose={() => setOpen(null)} />
      )}
    </div>
  );
}

function TeamCard({ team, onOpen }: { team: TeamCardData; onOpen?: () => void }) {
  const t = useTranslations("Organization.teams");
  const org = useTranslations("Organization");
  const label = "w-16 shrink-0 text-micro text-text-muted";
  return (
    <li className="flex flex-col gap-3 rounded-3xl bg-surface p-5">
      <div className="flex flex-col gap-0.5">
        <h3 className="truncate text-h9 font-semibold">
          <bdi>{team.name}</bdi>
        </h3>
        <p className="truncate text-micro text-text-muted">
          {team.supervisor
            ? t.rich("supervisor", {
                name: team.supervisor.name,
                bdi: (chunks) => <bdi>{chunks}</bdi>,
              })
            : t("noSupervisor")}
        </p>
      </div>
      <div className="flex items-center gap-3 border-b border-line pb-4">
        <span className="flex" aria-hidden="true">
          {team.agents.slice(0, FACES).map((p) => (
            <InitialsAvatar
              key={p.id}
              initials={initialsOf(p.name)}
              size="sm"
              className="-ms-2 text-micro text-accent-text ring-2 ring-surface first:ms-0"
            />
          ))}
          {team.agents.length > FACES && (
            <span className="-ms-2 flex size-8 items-center justify-center rounded-full border border-line bg-surface text-micro text-text-muted ring-2 ring-surface">
              +{team.agents.length - FACES}
            </span>
          )}
        </span>
        <div className="flex flex-col gap-0.5">
          <p className="text-mini font-medium">{t("agents", { count: team.agents.length })}</p>
          <p className="flex items-center gap-1.5 text-micro text-text-muted">
            <span
              className={cn(
                "size-1.5 rounded-full",
                team.low ? "bg-status-busy" : "bg-status-available",
              )}
            />
            {t("online", { count: team.online })}
          </p>
        </div>
      </div>
      <dl className="flex flex-col gap-2.5">
        <div className="flex items-center gap-2">
          <dt className={label}>{t("queues")}</dt>
          <dd className="flex min-w-0 flex-wrap gap-1">
            {team.queues.length === 0 && <span className="text-mini text-text-muted">—</span>}
            {team.queues.map((q) => (
              <Badge key={q.id} variant="neutral">
                <bdi>{q.name}</bdi>
              </Badge>
            ))}
          </dd>
        </div>
        <div className="flex items-center gap-2">
          <dt className={label}>{t("channels")}</dt>
          <dd className="min-w-0 truncate text-mini">
            {team.channels.map((c) => org(`profile.values.channel.${c}`)).join(org("separator")) ||
              "—"}
          </dd>
        </div>
      </dl>
      <div className="mt-auto flex flex-wrap items-center gap-4">
        {onOpen && (
          <button
            type="button"
            className={linkButton}
            aria-label={t("openOf", { name: team.name })}
            onClick={onOpen}
          >
            {t("open")}
          </button>
        )}
        <Link
          href={`/organization/users?team=${encodeURIComponent(team.name)}`}
          className={linkButton}
          aria-label={t("membersOf", { name: team.name })}
        >
          {t("members")}
        </Link>
        {team.low && <Badge variant="warning">{t("low")}</Badge>}
      </div>
    </li>
  );
}
