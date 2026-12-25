"use client";

import { useLocale, useTranslations } from "next-intl";
import { useCallback, type ReactNode } from "react";
import { toast } from "sonner";
import { ActionToast } from "@/components/shared/action-toast";
import { DocumentText, ExportIcon, SearchZoomOut1 } from "@/components/icons";
import { DataTable, type Column } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { FactRow } from "@/components/shared/fact-row";
import { FilterBar } from "@/components/shared/filter-bar";
import { NoAccess } from "@/components/shared/no-access";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { downloadCsv, toCsv } from "@/lib/csv";
import { daysAgo, formatDate, formatNumber, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAuditList } from "../../hooks/use-audit-list";
import { auditPeriods, SYSTEM } from "../../lib/audit";
import { auditAreas, type AuditArea, type AuditData, type AuditEntry } from "../../lib/types";
import { PersonName } from "../person-name";
import { useAuditText } from "../use-audit-text";

const areaBadge = {
  people: "positive",
  roles: "warning",
  live: "negative",
  routing: "neutral",
  security: "neutral",
  settings: "neutral",
  channels: "neutral",
} as const satisfies Record<AuditArea, string>;

/** 18.5 Audit log (Figma 628:62127). */
export function AuditPage({ data, tabs }: { data: AuditData; tabs: ReactNode }) {
  const t = useTranslations("Organization.audit");
  if (data.access === "none")
    return <NoAccess title={t("noAccess.title")} body={t("noAccess.body")} />;
  return <Audit data={data} tabs={tabs} />;
}

function Audit({ data, tabs }: { data: Exclude<AuditData, { access: "none" }>; tabs: ReactNode }) {
  const t = useTranslations("Organization.audit");
  const org = useTranslations("Organization");
  const list = useTranslations("Common.list");
  const locale = useLocale();
  const { title, detail } = useAuditText();
  const textOf = useCallback(
    (e: AuditEntry) => `${t(`actions.${e.action}`)} ${t(`areas.${e.area}`)}`,
    [t],
  );
  const { query, entries, found, shown, open, select, loadMore, setFilters, clearFilters } =
    useAuditList(data.entries, data.now, textOf);

  const actorName = (e: AuditEntry) => e.actor?.name ?? t("system");
  const day = (iso: string) => {
    const days = daysAgo(iso, new Date(data.now), data.timeZone);
    return days <= 0
      ? t("today")
      : days === 1
        ? t("yesterday")
        : formatDate(iso, locale, data.timeZone);
  };
  const people = [...new Set(entries.map((e) => e.actor?.name).filter((n) => n !== undefined))];

  const columns: Column<AuditEntry>[] = [
    {
      key: "when",
      header: t("columns.when"),
      cell: (e) => (
        <span className="flex flex-col gap-0.5">
          <span className="text-mini font-medium">{day(e.at)}</span>
          <span className="text-micro text-text-muted">{formatTime(e.at, data.timeZone)}</span>
        </span>
      ),
    },
    {
      key: "who",
      header: t("columns.who"),
      cell: (e) => <PersonName name={actorName(e)} />,
    },
    {
      key: "what",
      header: t("columns.what"),
      className: "w-full max-w-0 min-w-56",
      cell: (e) => (
        // The button covers the whole row.
        <button
          type="button"
          aria-pressed={e.id === open?.id}
          onClick={() => select(e.id)}
          className="flex w-full flex-col gap-0.5 text-start outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"
        >
          <span
            className={cn(
              "text-mini font-medium",
              e.id === open?.id ? "text-accent-text" : "text-text-strong",
            )}
          >
            {title(e)}
          </span>
          <span className="w-full truncate text-micro text-text-muted">{detail(e)}</span>
        </button>
      ),
    },
    {
      key: "area",
      header: t("columns.area"),
      cell: (e) => <Badge variant={areaBadge[e.area]}>{t(`areas.${e.area}`)}</Badge>,
    },
  ];

  const exportCsv = () =>
    downloadCsv(
      `audit_${new Date().toISOString().slice(0, 10)}.csv`,
      toCsv([
        [t("columns.when"), t("columns.who"), t("columns.what"), t("details"), t("columns.area")],
        ...found.map((e) => [
          `${formatDate(e.at, locale, data.timeZone)} ${formatTime(e.at, data.timeZone)}`,
          actorName(e),
          title(e),
          detail(e),
          t(`areas.${e.area}`),
        ]),
      ]),
    );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={org("title")}
        subtitle={t("subtitle")}
        actions={
          <Button
            variant="outline"
            className="h-10 rounded-xl px-4"
            disabled={found.length === 0}
            onClick={exportCsv}
          >
            <ExportIcon />
            {org("users.export")}
          </Button>
        }
      />
      {tabs}
      <FilterBar
        variant="outline"
        search={{ label: t("search"), value: query.q, onChange: (q) => setFilters({ q }) }}
        selects={[
          {
            key: "who",
            label: t("columns.who"),
            allLabel: t("anyone"),
            value: query.who,
            options: [
              ...people.map((name) => ({ value: name, label: name })),
              { value: SYSTEM, label: t("system") },
            ],
            onChange: (who) => setFilters({ who }),
          },
          {
            key: "area",
            label: t("columns.area"),
            allLabel: t("allAreas"),
            value: query.area,
            options: auditAreas.map((a) => ({ value: a, label: t(`areas.${a}`) })),
            onChange: (v) => setFilters({ area: auditAreas.find((a) => a === v) ?? null }),
          },
          {
            key: "period",
            label: t("period"),
            allLabel: t("periods.all"),
            value: query.period === "all" ? null : query.period,
            options: (["7", "30"] as const).map((p) => ({ value: p, label: t(`periods.${p}`) })),
            onChange: (v) => setFilters({ period: auditPeriods.find((p) => p === v) ?? "all" }),
          },
        ]}
      />
      <div className="grid items-start gap-4 xl:grid-cols-[2fr_1fr]">
        <SectionCard
          title={t("changes")}
          subtitle={t("changesNote", {
            count: found.length,
            period: t(`periods.${query.period}`),
          })}
        >
          {shown.length > 0 ? (
            <DataTable label={t("changes")} columns={columns} rows={shown} rowKey={(e) => e.id} />
          ) : (
            <EmptyState
              icon={entries.length ? SearchZoomOut1 : DocumentText}
              title={entries.length ? list("noResultsTitle") : t("emptyTitle")}
              description={entries.length ? list("noResultsBody") : t("emptyBody")}
              className="py-20"
              action={
                entries.length > 0 && (
                  <Button variant="outline" className="rounded-xl" onClick={clearFilters}>
                    {list("clearFilters")}
                  </Button>
                )
              }
            />
          )}
          {shown.length > 0 && (
            <div className="flex min-h-9 flex-wrap items-center justify-between gap-3">
              <p className="text-mini text-text-muted" aria-live="polite">
                {t("showing", {
                  shown: formatNumber(shown.length),
                  total: formatNumber(found.length),
                })}
              </p>
              {shown.length < found.length && (
                <Button variant="outline" size="sm" className="rounded-lg" onClick={loadMore}>
                  {t("loadMore")}
                </Button>
              )}
            </div>
          )}
        </SectionCard>
        {open && (
          <EntryCard
            entry={open}
            when={t("at", {
              date: day(open.at),
              time: formatTime(open.at, data.timeZone),
            })}
            who={
              open.actor
                ? t("actor", {
                    name: open.actor.name,
                    role: org(`roles.names.${open.actor.role}`),
                  })
                : t("system")
            }
            onCopy={async () => {
              const url = new URL(window.location.href);
              url.searchParams.set("entry", open.id);
              try {
                await navigator.clipboard.writeText(url.href);
                toast.custom(() => <ActionToast title={t("copied")} />);
              } catch {
                toast.custom(() => <ActionToast title={t("copyFailed")} />);
              }
            }}
          />
        )}
      </div>
    </div>
  );
}

function EntryCard({
  entry,
  when,
  who,
  onCopy,
}: {
  entry: AuditEntry;
  when: string;
  who: string;
  onCopy: () => void;
}) {
  const t = useTranslations("Organization.audit");
  const { title, value } = useAuditText();
  return (
    <SectionCard title={title(entry)} subtitle={when} className="xl:sticky xl:top-20">
      <dl>
        <FactRow label={t("changedBy")}>
          <bdi>{who}</bdi>
        </FactRow>
        <FactRow label={t(entry.personId ? "person" : "item")}>
          <bdi>{entry.target}</bdi>
        </FactRow>
        {entry.note != null && (
          <FactRow label={t("note")}>
            <bdi>{value(entry.note)}</bdi>
          </FactRow>
        )}
        {entry.from && (
          <FactRow label={t("from")}>
            <bdi>{`${entry.from.city} · ${entry.from.device}`}</bdi>
          </FactRow>
        )}
        <FactRow label={t("columns.area")}>{t(`areas.${entry.area}`)}</FactRow>
      </dl>
      {entry.changes.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-mini font-medium">{t("columns.what")}</h3>
          <ul className="flex flex-col gap-2">
            {entry.changes.map((c) => (
              <li key={c.field} className="flex flex-col gap-2 rounded-2xl bg-surface-muted p-3">
                <p className="text-micro text-text-muted">{t(`fields.${c.field}`)}</p>
                <p className="flex flex-wrap items-center gap-2">
                  <Badge variant="negative">
                    <span className="sr-only">{t("before")}</span>
                    <bdi>{value(c.from)}</bdi>
                  </Badge>
                  <span aria-hidden="true" className="text-text-muted rtl:rotate-180">
                    →
                  </span>
                  <Badge variant="positive">
                    <span className="sr-only">{t("after")}</span>
                    <bdi>{value(c.to)}</bdi>
                  </Badge>
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {entry.personId && (
          <Button asChild variant="outline" size="sm" className="rounded-lg">
            <Link href={`/organization/users?q=${encodeURIComponent(entry.target)}`}>
              {t("openPerson")}
            </Link>
          </Button>
        )}
        <Button variant="quiet" size="sm" onClick={onCopy}>
          {t("copyLink")}
        </Button>
      </div>
      <p className="text-micro text-text-muted">{t("readOnly")}</p>
    </SectionCard>
  );
}
