"use client";

import { useTranslations } from "next-intl";
import { Fragment } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  areaAccessOf,
  areaGroups,
  pageAccessOf,
  pageActions,
  workPages,
  type AreaGroup,
  type Mark,
  type Scope,
  type WorkSection,
} from "../../lib/permissions";
import type { Role } from "../../lib/types";
import { ScopeBadge } from "./roles-page";

const head = "h-9 text-center text-mini text-text-muted first:text-start";
const groupCell = "bg-surface-muted py-2 text-mini font-semibold text-text-strong";

function MarkCell({ value }: { value: Mark }) {
  const t = useTranslations("Organization.roles.marks");
  const state = value === null ? "none" : value ? "yes" : "no";
  return (
    <TableCell className="text-center">
      <span aria-hidden="true" className={value ? "text-positive" : "text-text-subtle"}>
        {value === null ? "·" : value ? "✓" : "—"}
      </span>
      <span className="sr-only">{t(state)}</span>
    </TableCell>
  );
}

const ScopeCell = ({ scope }: { scope: Scope | null }) => (
  <TableCell className="text-center">
    {scope ? <ScopeBadge scope={scope} /> : <span className="text-text-subtle">—</span>}
  </TableCell>
);

function NameCell({ name, hint }: { name: string; hint: string }) {
  return (
    <TableHead scope="row" className="h-auto min-w-52 py-2.5 whitespace-normal">
      <span className="block text-mini font-medium text-text-strong">{name}</span>
      <span className="block text-micro font-normal text-text-muted">{hint}</span>
    </TableHead>
  );
}

/** What the role may do, area by area. */
export function AreasTable({ role }: { role: Role }) {
  const t = useTranslations("Organization.roles");
  const groups = Object.keys(areaGroups) as AreaGroup[];
  return (
    <Table aria-label={t("views.summary")}>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          {(["area", "see", "change", "delete", "scope"] as const).map((c) => (
            <TableHead key={c} className={head}>
              {t(`columns.${c}`)}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {groups.map((group) => (
          <Fragment key={group}>
            <TableRow className="hover:bg-transparent">
              <TableHead scope="colgroup" colSpan={5} className={groupCell}>
                {t(`groups.${group}`)}
              </TableHead>
            </TableRow>
            {areaGroups[group].map((area) => {
              const access = areaAccessOf(role, area);
              return (
                <TableRow key={area}>
                  <NameCell name={t(`areas.${area}.name`)} hint={t(`areas.${area}.hint`)} />
                  <MarkCell value={access.view} />
                  <MarkCell value={access.change} />
                  <MarkCell value={access.remove} />
                  <ScopeCell scope={access.scope} />
                </TableRow>
              );
            })}
          </Fragment>
        ))}
      </TableBody>
    </Table>
  );
}

/** The pages of the Work group, action by action. */
export function PagesTable({ role }: { role: Role }) {
  const t = useTranslations("Organization.roles");
  const sections = Object.keys(workPages) as WorkSection[];
  return (
    <Table aria-label={t("views.pages")}>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          {(["page", ...pageActions, "scope"] as const).map((c) => (
            <TableHead key={c} className={head}>
              {t(`columns.${c}`)}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {sections.map((section) => (
          <Fragment key={section}>
            <TableRow className="hover:bg-transparent">
              <TableHead scope="colgroup" colSpan={7} className={groupCell}>
                <span className="flex justify-between gap-3">
                  {t(`sections.${section}`)}
                  <span className="text-micro font-normal text-text-muted">
                    {t("pageCount", { count: workPages[section].length })}
                  </span>
                </span>
              </TableHead>
            </TableRow>
            {workPages[section].map((page) => {
              const access = pageAccessOf(role, page);
              return (
                <TableRow key={page}>
                  <NameCell name={t(`pages.${page}.name`)} hint={t(`pages.${page}.hint`)} />
                  {pageActions.map((a) => (
                    <MarkCell key={a} value={access.marks[a]} />
                  ))}
                  <ScopeCell scope={access.scope} />
                </TableRow>
              );
            })}
          </Fragment>
        ))}
      </TableBody>
    </Table>
  );
}
