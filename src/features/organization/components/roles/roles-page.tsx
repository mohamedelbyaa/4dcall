"use client";

import { useTranslations } from "next-intl";
import { parseAsStringLiteral, useQueryStates } from "nuqs";
import type { ReactNode } from "react";
import { Tabs } from "radix-ui";
import { NoAccess } from "@/components/shared/no-access";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { SoonButton } from "@/components/shared/soon-button";
import { Badge } from "@/components/ui/badge";
import { useDirection } from "@/components/ui/direction";
import { cn } from "@/lib/utils";
import { useStoredPeople } from "../../hooks/use-organization";
import type { Scope } from "../../lib/permissions";
import { roles, type RolesData } from "../../lib/types";
import { AreasTable, PagesTable } from "./permission-tables";

const views = ["summary", "pages"] as const;

/** 18.4 Roles & permissions (Figma 628:61338 and 628:61679). Custom roles come in P2 (MOD-09). */
export function RolesPage({ data, tabs }: { data: RolesData; tabs: ReactNode }) {
  const t = useTranslations("Organization.roles");
  if (data.access === "none")
    return <NoAccess title={t("noAccess.title")} body={t("noAccess.body")} />;
  return <Roles data={data} tabs={tabs} />;
}

function Roles({ data, tabs }: { data: Exclude<RolesData, { access: "none" }>; tabs: ReactNode }) {
  const t = useTranslations("Organization.roles");
  const org = useTranslations("Organization");
  const common = useTranslations("Common");
  const dir = useDirection();
  const people = useStoredPeople(data.people);
  const [{ role, view }, setQuery] = useQueryStates({
    role: parseAsStringLiteral(roles).withDefault("supervisor"),
    view: parseAsStringLiteral(views).withDefault("summary"),
  });
  const count = (r: string) =>
    people.filter((p) => p.role === r && p.status !== "deactivated").length;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={org("title")}
        subtitle={t("subtitle", { count: roles.length })}
        actions={
          <SoonButton className="h-10 rounded-xl px-4" soonLabel={common("soon")}>
            {t("add")}
          </SoonButton>
        }
      />
      {tabs}
      <div className="grid items-start gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="flex flex-col gap-2">
          <h2 id="built-in" className="text-mini text-text-muted">
            {t("builtIn")}
          </h2>
          <ul aria-labelledby="built-in" className="flex flex-col gap-2">
            {roles.map((r) => (
              <li key={r}>
                <button
                  type="button"
                  aria-pressed={r === role}
                  onClick={() => setQuery({ role: r })}
                  className={cn(
                    "flex w-full flex-col gap-1 rounded-2xl border bg-surface p-4 text-start outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                    r === role
                      ? "border-accent-text bg-positive-bg"
                      : "border-line hover:bg-surface-muted",
                  )}
                >
                  <span className="flex w-full items-baseline justify-between gap-2">
                    <span className="text-body-xxs font-semibold text-text-strong">
                      {t(`names.${r}`)}
                    </span>
                    <span className="text-micro text-text-muted">
                      {t("people", { count: count(r) })}
                    </span>
                  </span>
                  <span className="text-micro text-text-muted">{t(`about.${r}`)}</span>
                </button>
              </li>
            ))}
          </ul>
          <h2 className="mt-2 text-mini text-text-muted">{t("custom")}</h2>
          <p className="rounded-2xl border border-dashed border-line-strong p-4 text-center text-micro text-text-muted">
            {t("customSoon")}
          </p>
        </div>
        <SectionCard
          title={t(`names.${role}`)}
          subtitle={t("cardSubtitle", { count: count(role) })}
        >
          <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-surface-muted px-4 py-3">
            <p className="min-w-0 flex-1 text-mini text-text-default">{t("locked")}</p>
            <SoonButton
              variant="outline"
              size="sm"
              className="rounded-lg"
              soonLabel={common("soon")}
            >
              {t("duplicate")}
            </SoonButton>
          </div>
          <Tabs.Root
            dir={dir}
            value={view}
            onValueChange={(v) => setQuery({ view: views.find((x) => x === v) ?? null })}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Tabs.List aria-label={t("viewsLabel")} className="flex gap-1">
                {views.map((v) => (
                  <Tabs.Trigger
                    key={v}
                    value={v}
                    className="h-9 rounded-xl px-4 text-mini text-text-muted outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-ring/50 data-[state=active]:bg-surface-muted data-[state=active]:font-medium data-[state=active]:text-text-strong"
                  >
                    {t(`views.${v}`)}
                  </Tabs.Trigger>
                ))}
              </Tabs.List>
              <ul className="flex flex-wrap gap-3 text-micro text-text-muted">
                {(["own", "team", "all"] as const).map((s) => (
                  <li key={s} className="flex items-center gap-1.5">
                    <ScopeBadge scope={s} /> {t(`scopeHints.${s}`)}
                  </li>
                ))}
              </ul>
            </div>
            <Tabs.Content value="summary" className="outline-none">
              <AreasTable role={role} />
            </Tabs.Content>
            <Tabs.Content value="pages" className="outline-none">
              <PagesTable role={role} />
            </Tabs.Content>
          </Tabs.Root>
        </SectionCard>
      </div>
    </div>
  );
}

export function ScopeBadge({ scope }: { scope: Scope }) {
  const t = useTranslations("Organization.roles.scopes");
  return <Badge variant={scope === "all" ? "positive" : "neutral"}>{t(scope)}</Badge>;
}
