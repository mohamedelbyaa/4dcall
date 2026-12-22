"use client";

import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft, SearchZoomOut1, Slash } from "@/components/icons";
import { DataTable, TableFooter, type Column } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { FilterBar } from "@/components/shared/filter-bar";
import { SectionCard } from "@/components/shared/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InitialsAvatar } from "@/components/ui/initials-avatar";
import { Link } from "@/i18n/navigation";
import { formatDate, formatNumber } from "@/lib/format";
import { formatPhone } from "@/lib/phone";
import type { useContactList } from "../hooks/use-contact-list";
import { channels, initialsOf } from "../lib/contact";
import { valuesOf, type BlockRow } from "../lib/filter";
import { blockReasons, type BlockReason, type ContactsAccess } from "../lib/types";
import type { ContactDialog } from "./contact-dialogs";

const tone = {
  spam: "negative",
  abusive: "negative",
  wrongNumber: "neutral",
  other: "warning",
} as const satisfies Record<BlockReason, string>;

/** Blocked contacts, opened from the list's "…" menu (Figma 725:10506). */
export function BlockedList({
  list,
  access,
  timeZone,
  onOpen,
}: {
  list: ReturnType<typeof useContactList>;
  access: ContactsAccess;
  timeZone: string;
  onOpen: (dialog: ContactDialog) => void;
}) {
  const t = useTranslations("Contacts.blocked");
  const tl = useTranslations("Contacts.list");
  const tf = useTranslations("Contacts.filters");
  const reasonName = useTranslations("Contacts.reasons");
  const channelName = useTranslations("Contacts.channels");
  const unknown = useTranslations("Contacts")("unknownNumber");
  const locale = useLocale();
  const { query, blocks, foundBlocks: found, blockPage: page, setFilters } = list;
  const date = (iso: string) => formatDate(iso, locale, timeZone);

  const columns: Column<BlockRow>[] = [
    {
      key: "contact",
      header: t("contact"),
      className: "min-w-56",
      cell: (b) => (
        <span className="flex items-center gap-2 text-sm">
          <InitialsAvatar size="sm" initials={b.contact ? initialsOf(b.contact.name) : "#"} />
          {b.contact ? (
            <Link
              href={`/contacts/${b.contact.id}`}
              className="rounded-sm font-medium text-text-strong outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <bdi>{b.contact.name}</bdi>
            </Link>
          ) : (
            <span className="text-text-muted">{unknown}</span>
          )}
        </span>
      ),
    },
    {
      key: "phone",
      header: t("phone"),
      className: "text-body-xxs text-text-muted",
      cell: (b) => (b.phone ? <bdi>{formatPhone(b.phone)}</bdi> : "—"),
    },
    {
      key: "reason",
      header: t("reason"),
      cell: (b) => <Badge variant={tone[b.reason]}>{reasonName(b.reason)}</Badge>,
    },
    {
      key: "by",
      header: t("by"),
      className: "text-body-xxs",
      cell: (b) => <bdi>{b.blockedBy}</bdi>,
    },
    {
      key: "date",
      header: t("date"),
      className: "text-body-xxs text-text-muted",
      cell: (b) => date(b.blockedAt),
    },
    {
      key: "expires",
      header: t("expires"),
      className: "text-body-xxs text-text-muted",
      cell: (b) => (b.expiresAt ? date(b.expiresAt) : t("never")),
    },
  ];
  if (access.block) {
    columns.push({
      key: "action",
      header: <span className="sr-only">{t("action")}</span>,
      className: "text-end",
      cell: (b) => (
        <Button
          variant="ghost"
          className="rounded-xl bg-surface-muted"
          aria-label={t("unblockName", {
            name: b.contact?.name ?? (b.phone ? formatPhone(b.phone) : unknown),
          })}
          onClick={() => onOpen({ kind: "unblock", block: b })}
        >
          {t("unblock")}
        </Button>
      ),
    });
  }

  return (
    <SectionCard
      start={
        <Button
          variant="quiet"
          size="icon"
          className="-ms-1 shrink-0"
          aria-label={t("back")}
          onClick={() => list.setTab("all")}
        >
          <ArrowLeft className="size-[18px] rtl:rotate-180" />
        </Button>
      }
      title={t("title")}
      subtitle={t("subtitle", { count: formatNumber(blocks.length) })}
      className="rounded-[40px]"
    >
      {blocks.length === 0 ? (
        <EmptyState
          icon={Slash}
          title={t("emptyTitle")}
          description={t("emptyBody")}
          className="py-20"
        />
      ) : (
        <>
          <FilterBar
            variant="outline"
            search={{ label: tf("search"), value: query.q, onChange: (q) => setFilters({ q }) }}
            selects={[
              {
                key: "reason",
                label: t("reason"),
                allLabel: t("allReasons"),
                value: query.reason,
                options: blockReasons.map((r) => ({ value: r, label: reasonName(r) })),
                onChange: (v) => setFilters({ reason: blockReasons.find((r) => r === v) ?? null }),
              },
              {
                key: "by",
                label: t("by"),
                allLabel: t("allPeople"),
                value: query.by,
                options: valuesOf(blocks, (b) => b.blockedBy).map((v) => ({ value: v, label: v })),
                onChange: (by) => setFilters({ by }),
              },
              {
                key: "channel",
                label: t("channel"),
                allLabel: t("allChannels"),
                value: query.channel,
                options: channels.map((c) => ({ value: c, label: channelName(c) })),
                onChange: (v) => setFilters({ channel: channels.find((c) => c === v) ?? null }),
              },
            ]}
          />
          {found.length === 0 ? (
            <EmptyState
              icon={SearchZoomOut1}
              title={t("noResultsTitle")}
              description={tl("noResultsBody")}
              className="py-20"
              action={
                <Button variant="outline" className="rounded-xl" onClick={list.clearFilters}>
                  {tf("clear")}
                </Button>
              }
            />
          ) : (
            <>
              <DataTable
                label={t("label")}
                columns={columns}
                rows={page.rows}
                rowKey={(b) => b.id}
              />
              <TableFooter
                className="px-3"
                previousLabel={tl("previous")}
                nextLabel={tl("next")}
                page={page.page}
                pageCount={page.pageCount}
                onPageChange={list.setPage}
              >
                {tl("showing", {
                  from: formatNumber(page.from),
                  to: formatNumber(page.to),
                  total: formatNumber(found.length),
                })}
              </TableFooter>
            </>
          )}
        </>
      )}
    </SectionCard>
  );
}
