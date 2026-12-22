"use client";

import { useTranslations } from "next-intl";
import type {
  Channel,
  Contact,
  ContactActivity,
  ContactNote,
  ContactTicket,
  InternalChat,
} from "../../lib/types";
import { ActivitySection } from "./activity-section";
import { ChannelsSection } from "./channels-section";
import { ContactHeader } from "./contact-header";
import { DetailsSection } from "./details-section";
import { InternalChatSection } from "./internal-chat-section";
import type { ReactNode } from "react";
import { NotesSection } from "./notes-section";
import { RequirementsSection } from "./requirements-section";
import { TagsSection } from "./tags-section";
import { TicketsSection } from "./tickets-section";

export interface ContactSidebarProps {
  contact: Contact;
  tickets: ContactTicket[];
  /** For the static internal chat section; not needed with internalChatSlot. */
  internalChats?: InternalChat[];
  notes: ContactNote[];
  activity: ContactActivity[];
  /** Channel whose messages the thread is showing (highlighted). */
  selectedChannel?: Channel | null;
  /** Click on a connected channel; leave out to make the rows static. */
  onChannelSelect?: (channel: Channel) => void;
  /** "Add Connection" on a missing channel; leave out to disable the button. */
  onAddConnection?: (channel: Channel) => void;
  /** Replaces the static internal chat section (the Chat center passes a live one). */
  internalChatSlot?: ReactNode;
  /** Replaces the header's "More" button (the contact profile adds Unblock and its own menu). */
  contactActions?: ReactNode;
}

/**
 * Right sidebar: customer details (Figma component "Sidebar", 2406:65508).
 * Data comes in through props, so other screens (Contacts, Live) can reuse it.
 */
export function ContactSidebar({
  contact,
  tickets,
  internalChats = [],
  notes,
  activity,
  selectedChannel = null,
  onChannelSelect,
  onAddConnection,
  internalChatSlot,
  contactActions,
}: ContactSidebarProps) {
  const t = useTranslations("Chat.contact");
  return (
    <aside
      aria-label={t("title")}
      className="flex min-h-0 flex-col overflow-y-auto rounded-[20px] bg-surface"
    >
      <ContactHeader contact={contact} actions={contactActions} />
      <div className="flex flex-col px-5 pb-6">
        <ChannelsSection
          contact={contact}
          selected={selectedChannel}
          onSelect={onChannelSelect}
          onAddConnection={onAddConnection}
        />
        <TicketsSection tickets={tickets} />
        <DetailsSection contact={contact} />
        <RequirementsSection contact={contact} />
        {internalChatSlot ?? <InternalChatSection chats={internalChats} />}
        <NotesSection notes={notes} />
        <TagsSection tags={contact.tags} />
        <ActivitySection activity={activity} />
      </div>
    </aside>
  );
}
