"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Add, ExportIcon, Import } from "@/components/icons";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { useDirection } from "@/components/ui/direction";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatNumber } from "@/lib/format";
import { useContactList } from "../hooks/use-contact-list";
import type { ContactsData } from "../lib/types";
import { BlockedList } from "./blocked-list";
import { ContactDialogs, type ContactDialog } from "./contact-dialogs";
import { ContactList } from "./contact-list";
import { ExportDialog } from "./export-dialog";
import { ImportDialog } from "./import-dialog";
import { NoAccess } from "./no-access";

const action = "h-10 rounded-xl px-4";

/** Contacts (7.1): all contacts and blocked ones, with import and export. */
export function ContactsPage({ data }: { data: ContactsData }) {
  const t = useTranslations("Contacts");
  const dir = useDirection();
  const { access } = data;
  const list = useContactList(data);
  const { query, contacts, blocks, foundContacts } = list;
  const [dialog, setDialog] = useState<ContactDialog | null>(null);
  const [transfer, setTransfer] = useState<"import" | "export" | null>(null);
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  // A contact deleted from its row menu can't stay selected.
  const selectedContacts = contacts.filter((c) => picked.has(c.id));

  if (!access.view) return <NoAccess />;

  const blockedTab = query.tab === "blocked";
  const count = {
    contacts: formatNumber(contacts.length),
    blocked: formatNumber(blocks.length),
  };

  return (
    <>
      <Tabs
        dir={dir}
        value={query.tab}
        onValueChange={(tab) => list.setTab(tab === "blocked" ? "blocked" : "all")}
        className="gap-5"
      >
        <PageHeader
          title={t("title")}
          subtitle={
            blockedTab
              ? t("counts", { contacts: contacts.length, blocked: count.blocked })
              : t("subtitle")
          }
          actions={
            blockedTab ? (
              access.block && (
                <Button
                  className={action}
                  onClick={() => setDialog({ kind: "block", contact: null })}
                >
                  {t("actions.blockNumber")}
                </Button>
              )
            ) : (
              <>
                {access.transfer && (
                  <>
                    <Button
                      variant="outline"
                      className={action}
                      disabled={contacts.length === 0}
                      onClick={() => setTransfer("export")}
                    >
                      <Import />
                      {t("actions.export")}
                    </Button>
                    <Button
                      variant="outline"
                      className={action}
                      onClick={() => setTransfer("import")}
                    >
                      <ExportIcon />
                      {t("actions.import")}
                    </Button>
                  </>
                )}
                <Button
                  variant="strong"
                  className={action}
                  onClick={() => setDialog({ kind: "add" })}
                >
                  <Add />
                  {t("actions.add")}
                </Button>
              </>
            )
          }
        />
        <TabsList aria-label={t("tabs.label")} className="h-10! bg-transparent p-0">
          {(["all", "blocked"] as const).map((tab) => (
            <TabsTrigger
              key={tab}
              value={tab}
              className="h-10 rounded-xl px-4 font-normal data-[state=active]:bg-surface dark:data-[state=active]:border-transparent dark:data-[state=active]:bg-surface-muted"
            >
              {t(`tabs.${tab}`, { count: tab === "all" ? count.contacts : count.blocked })}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="all">
          <ContactList
            list={list}
            access={access}
            selected={new Set(selectedContacts.map((c) => c.id))}
            onSelectedChange={setPicked}
            onOpen={setDialog}
          />
        </TabsContent>
        <TabsContent value="blocked">
          <BlockedList list={list} access={access} timeZone={data.timeZone} onOpen={setDialog} />
        </TabsContent>
      </Tabs>

      <ContactDialogs dialog={dialog} onClose={() => setDialog(null)} />
      {transfer === "export" && (
        <ExportDialog
          contacts={contacts}
          filtered={foundContacts.length < contacts.length ? foundContacts : null}
          selected={selectedContacts}
          onClose={() => setTransfer(null)}
        />
      )}
      {transfer === "import" && (
        <ImportDialog
          contacts={contacts}
          timeZone={data.timeZone}
          onClose={() => setTransfer(null)}
          onView={(tag) => {
            setTransfer(null);
            list.clearFilters();
            list.setFilters({ tag });
          }}
        />
      )}
    </>
  );
}
