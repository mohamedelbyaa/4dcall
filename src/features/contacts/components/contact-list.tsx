"use client";

import { useTranslations } from "next-intl";
import { More, Profile2User, SearchZoomOut1 } from "@/components/icons";
import { ChannelIcon } from "@/components/icons/channel-icon";
import { DataTable, TableFooter, type Column } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { FilterBar } from "@/components/shared/filter-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InitialsAvatar } from "@/components/ui/initials-avatar";
import { Link } from "@/i18n/navigation";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { valuesOf } from "@/lib/list";
import { initialsOf } from "@/lib/initials";
import type { useContactList } from "../hooks/use-contact-list";
import { channels, handlesOf } from "../lib/contact";
import { stages, type ContactRecord, type ContactsAccess } from "../lib/types";
import type { ContactDialog } from "./contact-dialogs";
import { ContactMenu } from "./contact-menu";
import { ListMenu } from "./list-menu";
import { MoreFilters } from "./more-filters";

const option = (value: string) => ({ value, label: value });

/** All contacts: filters, one line per customer, pages (Figma 2241:134089). */
export function ContactList({
  list,
  access,
  selected,
  onSelectedChange,
  onOpen,
}: {
  list: ReturnType<typeof useContactList>;
  access: ContactsAccess;
  selected: ReadonlySet<string>;
  onSelectedChange: (selected: ReadonlySet<string>) => void;
  onOpen: (dialog: ContactDialog) => void;
}) {
  const t = useTranslations("Contacts.list");
  const tf = useTranslations("Contacts.filters");
  const fields = useTranslations("Contacts.fields");
  const stageName = useTranslations("Contacts.stages");
  const channelName = useTranslations("Contacts.channels");
  const { query, contacts, blocks, contactPage: page, foundContacts: found, setFilters } = list;

  const toggle = (id: string) => {
    const next = new Set(selected);
    if (!next.delete(id)) next.add(id);
    onSelectedChange(next);
  };

  const columns: Column<ContactRecord>[] = [
    {
      key: "name",
      header: fields("name"),
      className: "w-full max-w-0 min-w-64",
      cell: (c) => <NameCell contact={c} blocked={blocks.some((b) => b.contact?.id === c.id)} />,
    },
    {
      key: "email",
      header: fields("email"),
      className: "w-60 min-w-60 max-w-60",
      cell: (c) => <bdi className="block truncate text-mini text-text-strong">{c.email}</bdi>,
    },
    {
      key: "channels",
      header: fields("channels"),
      className: "min-w-28",
      cell: (c) => <ChannelsCell contact={c} />,
    },
    {
      key: "stage",
      header: fields("stage"),
      className: "min-w-32",
      cell: (c) => (
        <span className="inline-block rounded-full bg-surface-muted px-2.5 py-1 text-body-xxs text-text-strong">
          {stageName(c.stage)}
        </span>
      ),
    },
    {
      key: "interactions",
      header: fields("interactions"),
      className: "min-w-28 text-mini text-text-muted",
      cell: (c) => t("interactions", { count: c.interactions }),
    },
    {
      key: "menu",
      header: t("menu"),
      cell: (c) => (
        <ContactMenu
          contact={c}
          block={blocks.find((b) => b.contact?.id === c.id)}
          access={access}
          onOpen={onOpen}
        >
          <Button
            variant="quiet"
            size="icon-sm"
            aria-label={t("rowMenu", { name: c.name })}
            className="relative z-10"
          >
            <More className="size-4" />
          </Button>
        </ContactMenu>
      ),
    },
  ];

  return (
    <section aria-label={t("label")} className="overflow-hidden rounded-[40px] bg-surface">
      <FilterBar
        variant="outline"
        className="border-b border-line p-4"
        search={{ label: t("search"), value: query.q, onChange: (q) => setFilters({ q }) }}
        selects={[
          {
            key: "creator",
            label: tf("creator"),
            allLabel: tf("allCreators"),
            value: query.creator,
            options: valuesOf(contacts, (c) => c.creator).map(option),
            onChange: (creator) => setFilters({ creator }),
          },
          {
            key: "company",
            label: tf("company"),
            allLabel: tf("allCompanies"),
            value: query.company,
            options: valuesOf(contacts, (c) => c.company).map(option),
            onChange: (company) => setFilters({ company }),
          },
        ]}
      >
        <MoreFilters
          filters={[
            {
              key: "stage",
              label: fields("stage"),
              value: query.stage,
              options: stages.map((s) => ({ value: s, label: stageName(s) })),
              onChange: (v) => setFilters({ stage: stages.find((s) => s === v) ?? null }),
            },
            {
              key: "channel",
              label: fields("channels"),
              value: query.channel,
              options: channels.map((c) => ({ value: c, label: channelName(c) })),
              onChange: (v) => setFilters({ channel: channels.find((c) => c === v) ?? null }),
            },
            {
              key: "tag",
              label: fields("tags"),
              value: query.tag,
              options: valuesOf(contacts, (c) => c.tags).map(option),
              onChange: (tag) => setFilters({ tag }),
            },
          ]}
          onClear={() => setFilters({ stage: null, channel: null, tag: null })}
        />
        <ListMenu blocked={blocks.length} onBlocked={() => list.setTab("blocked")} />
      </FilterBar>

      {found.length > 0 ? (
        <DataTable
          label={t("label")}
          hideHeader
          edge="px-6"
          columns={columns}
          rows={page.rows}
          rowKey={(c) => c.id}
          selection={{
            selected,
            onToggle: toggle,
            label: t("select"),
            rowLabel: (c) => t("selectRow", { name: c.name }),
          }}
        />
      ) : contacts.length > 0 ? (
        <EmptyState
          icon={SearchZoomOut1}
          title={t("noResultsTitle")}
          description={t("noResultsBody")}
          className="py-24"
          action={
            <Button variant="outline" className="rounded-xl" onClick={list.clearFilters}>
              {tf("clear")}
            </Button>
          }
        />
      ) : (
        <EmptyState
          icon={Profile2User}
          title={t("emptyTitle")}
          description={t("emptyBody")}
          className="py-24"
        />
      )}

      {(found.length > 0 || selected.size > 0) && (
        <TableFooter
          className="border-t border-line px-6 py-3"
          previousLabel={t("previous")}
          nextLabel={t("next")}
          page={page.page}
          pageCount={page.pageCount}
          onPageChange={list.setPage}
        >
          {found.length > 0 && (
            <span>
              {t("showing", {
                from: formatNumber(page.from),
                to: formatNumber(page.to),
                total: formatNumber(found.length),
              })}
            </span>
          )}
          {selected.size > 0 && (
            <>
              <span className="font-medium text-text-strong">
                {t("selected", { count: selected.size })}
              </span>
              <button
                type="button"
                onClick={() => onSelectedChange(new Set())}
                className="rounded-sm font-medium text-accent-text outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                {t("clearSelection")}
              </button>
            </>
          )}
        </TableFooter>
      )}
    </section>
  );
}

function NameCell({ contact: c, blocked }: { contact: ContactRecord; blocked: boolean }) {
  const t = useTranslations("Contacts");
  return (
    <div className="flex items-center gap-3">
      <InitialsAvatar initials={initialsOf(c.name)} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          {/* The link covers the whole row. */}
          <Link
            href={`/contacts/${c.id}`}
            className="truncate text-sm font-medium text-text-strong outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"
          >
            <bdi>{c.name}</bdi>
          </Link>
          {blocked && <Badge variant="negative">{t("list.blocked")}</Badge>}
        </div>
        <p className="truncate text-body-xxs text-text-muted">
          {c.role && c.company
            ? t.rich("roleAt", {
                role: c.role,
                company: c.company,
                bdi: (chunks) => <bdi>{chunks}</bdi>,
              })
            : c.role || c.company || "—"}
        </p>
      </div>
    </div>
  );
}

/** Connected channels are strong, missing ones faint; screen readers hear the connected ones. */
function ChannelsCell({ contact }: { contact: ContactRecord }) {
  const t = useTranslations("Contacts");
  const handles = handlesOf(contact);
  const connected = channels.filter((ch) => handles[ch]);
  return (
    <span className="flex items-center gap-2">
      <span className="sr-only">
        {connected.length
          ? connected.map((ch) => t(`channels.${ch}`)).join(" · ")
          : t("list.noChannels")}
      </span>
      {channels.map((ch) => (
        <ChannelIcon
          key={ch}
          view={ch}
          className={cn("size-4", handles[ch] ? "text-text-strong" : "text-text-subtle opacity-40")}
        />
      ))}
    </span>
  );
}
