"use client";

import { useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { contactActivity, contactNotes } from "../data/mock-data";
import { CurrentConversation, type TicketSlots } from "../lib/current-conversation";
import { useInternal } from "../lib/internal-store";
import { withLinks } from "../lib/linked-accounts";
import type { Channel, Conversation } from "../lib/types";
import { ContactSidebar } from "./contact-sidebar";
import { LiveInternalChatSection } from "./contact-sidebar/internal-chat-section";
import { ConversationThread, ThreadHeader } from "./conversation-thread";
import { InternalPanel, useReplyToast } from "./internal-chat";
import { LinkChannel } from "./link-channel";

/**
 * One customer: the thread and the customer sidebar, as two cells of the parent's grid.
 * Give it `key={conversation.id}`: the channel filter and the open panels belong to one customer.
 */
export function CustomerConversation({
  conversation: base,
  contactActions,
  back,
  tickets,
}: {
  conversation: Conversation;
  /** Replaces the sidebar's "More" button. */
  contactActions?: ReactNode;
  /** Back button at the start of the thread header, when the page came from a list. */
  back?: ReactNode;
  tickets?: TicketSlots;
}) {
  const links = useInternal((s) => s.links[base.id]);
  const conversation = withLinks(base, links);
  // Channel picked in the customer sidebar; the thread shows only that channel.
  const [channelFilter, setChannelFilter] = useState<Channel | null>(null);
  // Missing channel being linked to the customer (4.4).
  const [linking, setLinking] = useState<Channel | null>(null);
  const openPanel = useInternal((s) => s.openPanel);
  const cancelReply = useInternal((s) => s.cancelReply);
  useEffect(() => {
    openPanel(null);
    cancelReply();
  }, [openPanel, cancelReply]);

  return (
    <CurrentConversation value={conversation}>
      <ConversationThread
        conversation={conversation}
        channelFilter={channelFilter}
        onClearFilter={() => setChannelFilter(null)}
        header={<ThreadHeader conversation={conversation} back={back} tickets={tickets} />}
      />
      {/* Internal chat panels float over the customer sidebar (Flow 05). */}
      <div className="relative grid min-h-0 grid-rows-[minmax(0,1fr)]">
        <ContactSidebar
          contact={conversation.contact}
          contactActions={contactActions}
          ticketsSlot={tickets?.list}
          internalChatSlot={<LiveInternalChatSection conversationId={base.id} />}
          notes={contactNotes[base.id] ?? []}
          activity={contactActivity[base.id] ?? []}
          selectedChannel={channelFilter}
          onChannelSelect={(ch) => setChannelFilter((cur) => (cur === ch ? null : ch))}
          onAddConnection={setLinking}
        />
        <InternalPanel conversationId={base.id} />
      </div>
      {linking && (
        <LinkChannel
          conversation={conversation}
          channel={linking}
          onClose={() => setLinking(null)}
          // The thread can't stay filtered on a channel that is gone.
          onUndo={(channel) => setChannelFilter((cur) => (cur === channel ? null : cur))}
        />
      )}
    </CurrentConversation>
  );
}

/** The same, without the conversation list: the contact profile (7.2) in features/contacts. */
export function StandaloneConversation(props: ComponentProps<typeof CustomerConversation>) {
  const openPanel = useInternal((s) => s.openPanel);
  useReplyToast((_, chatId) => openPanel({ view: "chat", chatId }));
  // The mock store only knows the Chat center's own conversations, so it gets this one.
  const { id, messages } = props.conversation;
  useEffect(() => {
    useInternal.setState((s) =>
      s.threads[id] ? s : { threads: { ...s.threads, [id]: messages } },
    );
  }, [id, messages]);
  return (
    <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_334px] grid-rows-[minmax(0,1fr)] gap-1.5">
      <CustomerConversation {...props} />
    </div>
  );
}
