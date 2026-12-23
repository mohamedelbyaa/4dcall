"use client";

import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { More, User } from "@/components/icons";
import { BackButton } from "@/components/shared/back-button";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import {
  RoundButton,
  StandaloneConversation,
  type Contact,
  type Conversation,
  type TicketSlots,
} from "@/features/chat-center";
import { Link, useRouter } from "@/i18n/navigation";
import { formatDate } from "@/lib/format";
import { initialsOf } from "@/lib/initials";
import { useContact } from "../hooks/use-contact";
import { useListHref } from "../hooks/use-list-href";
import { channels, handlesOf } from "../lib/contact";
import { useContactsStore, withBlockEdits } from "../lib/contacts-store";
import { blockRows } from "../lib/filter";
import type { ContactRecord } from "../lib/types";
import type { ContactProfileData } from "../services/get-contacts";
import { ContactDialogs, type ContactDialog } from "./contact-dialogs";
import { ContactMenu } from "./contact-menu";
import { NoAccess } from "@/components/shared/no-access";

/** One customer (7.2): the Chat center's thread and customer sidebar, plus block and edit. */
export function ContactProfile({
  data,
  tickets,
}: {
  data: ContactProfileData;
  /** The Tickets module's parts, passed in by the route. */
  tickets?: TicketSlots;
}) {
  const t = useTranslations("Contacts");
  const locale = useLocale();
  const router = useRouter();
  const edits = useContactsStore();
  const [dialog, setDialog] = useState<ContactDialog | null>(null);

  const listHref = useListHref();
  const contact = useContact(data);
  const created = contact && formatDate(contact.createdAt, locale, data.timeZone);
  const conversation = useMemo(
    () => contact && created && conversationOf(contact, created, data),
    [contact, created, data],
  );

  if (!data.access.view) return <NoAccess title={t("noAccess.title")} body={t("noAccess.body")} />;
  if (!contact || !conversation) {
    return (
      <EmptyState
        icon={User}
        title={t("profile.notFoundTitle")}
        description={t("profile.notFoundBody")}
        className="rounded-[32px] bg-surface"
        action={
          <Button asChild variant="outline" className="rounded-xl">
            <Link href={listHref}>{t("profile.back")}</Link>
          </Button>
        }
      />
    );
  }

  const block = blockRows(withBlockEdits(data.blocks, edits), [contact]).find((b) => b.contact);

  return (
    <>
      <StandaloneConversation
        key={contact.id}
        conversation={conversation}
        tickets={tickets}
        back={<BackButton href={listHref} label={t("profile.back")} />}
        contactActions={
          <>
            {block && data.access.block && (
              <button
                type="button"
                onClick={() => setDialog({ kind: "unblock", block })}
                className="h-[49px] rounded-full border border-negative-line px-5 text-sm text-negative outline-none hover:bg-negative-bg focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                {t("unblock.submit")}
              </button>
            )}
            <ContactMenu contact={contact} block={block} access={data.access} onOpen={setDialog}>
              <RoundButton label={t("list.rowMenu", { name: contact.name })}>
                <More className="size-4" />
              </RoundButton>
            </ContactMenu>
          </>
        }
      />
      <ContactDialogs
        dialog={dialog}
        onClose={() => setDialog(null)}
        onDeleted={() => router.push(listHref)}
      />
    </>
  );
}

/** The contact's conversation with its latest details; an empty one when they never wrote or called. */
function conversationOf(
  c: ContactRecord,
  created: string,
  { conversation, messages }: ContactProfileData,
): Conversation {
  const handles = handlesOf(c);
  const connected = channels.filter((ch) => handles[ch]);
  const old = conversation?.contact;
  const contact: Contact = {
    initials: initialsOf(c.name),
    name: c.name,
    role: c.role,
    company: c.company,
    phone: c.phone ?? "",
    email: c.email,
    address: c.address,
    created,
    creator: c.creator,
    access: old?.access ?? "",
    segment: c.segment,
    budget: old?.budget ?? "",
    requirementDate: old?.requirementDate ?? "",
    tags: c.tags,
    onlineChannels: connected,
    handles,
  };
  const same = {
    name: c.name,
    initials: contact.initials,
    company: c.company,
    phone: contact.phone,
  };
  if (conversation) return { ...conversation, ...same, contact };
  return {
    id: c.id,
    ...same,
    preview: "",
    time: "",
    channels: connected,
    unread: 0,
    status: "open",
    contact,
    messages,
  };
}
