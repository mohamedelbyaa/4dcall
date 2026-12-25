"use client";

import { useTranslations } from "next-intl";
import { parseAsString, useQueryState } from "nuqs";
import { useState } from "react";
import { Add, ExportIcon, Import } from "@/components/icons";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";
import { useContactList } from "../hooks/use-contact-list";
import type { ContactsData } from "../lib/types";
import { BlockedList } from "./blocked-list";
import { ContactDialogs, type ContactDialog } from "./contact-dialogs";
import { ContactList } from "./contact-list";
import { ExportDialog } from "./export-dialog";
import { ImportDialog } from "./import-dialog";
import { NoAccess } from "@/components/shared/no-access";

const action = "h-10 rounded-xl px-4";

/** Contacts (7.1): all contacts, or the blocked ones, with import and export. */
export function ContactsPage({ data }: { data: ContactsData }) {
  const t = useTranslations("Contacts");
  const { access } = data;
  const list = useContactList(data);
  const { query, contacts, blocks, foundContacts } = list;
  const [dialog, setDialog] = useState<ContactDialog | null>(null);
  // ?new=+9665… comes from the search: open the form with that number.
  const [newPhone, setNewPhone] = useQueryState("new", parseAsString);
  const [transfer, setTransfer] = useState<"import" | "export" | null>(null);
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  // A contact deleted from its row menu can't stay selected.
  const selectedContacts = contacts.filter((c) => picked.has(c.id));

  if (!access.view) return <NoAccess title={t("noAccess.title")} body={t("noAccess.body")} />;

  const blockedTab = query.tab === "blocked";

  return (
    <>
      <div className="flex flex-col gap-5">
        <PageHeader
          title={t("title")}
          subtitle={
            blockedTab
              ? t("counts", { contacts: contacts.length, blocked: formatNumber(blocks.length) })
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
        {blockedTab ? (
          <BlockedList list={list} access={access} timeZone={data.timeZone} onOpen={setDialog} />
        ) : (
          <ContactList
            list={list}
            access={access}
            selected={new Set(selectedContacts.map((c) => c.id))}
            onSelectedChange={setPicked}
            onOpen={setDialog}
          />
        )}
      </div>

      <ContactDialogs
        dialog={dialog ?? (newPhone === null ? null : { kind: "add", phone: newPhone })}
        onClose={() => {
          setDialog(null);
          if (newPhone !== null) void setNewPhone(null);
        }}
      />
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
