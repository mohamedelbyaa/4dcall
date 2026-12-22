"use client";

import { Messages2 } from "@/components/icons";
import { EmptyState } from "@/components/shared/empty-state";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { Toaster } from "sonner";
import { contactActivity, contactNotes, contactTickets, conversations } from "../data/mock-data";
import { useDirection } from "@/components/ui/direction";
import { emptyFilters, filterConversations } from "../lib/filter";
import { useInternal } from "../lib/internal-store";
import { withLinks } from "../lib/linked-accounts";
import type { Channel } from "../lib/types";
import { ContactSidebar } from "./contact-sidebar";
import { LiveInternalChatSection } from "./contact-sidebar/internal-chat-section";
import { InternalPanel, useReplyToast } from "./internal-chat";
import { LinkChannel } from "./link-channel";
import { ConversationList } from "./conversation-list";
import { ConversationThread } from "./conversation-thread";

/** Chat center 4.1–4.3: conversation list (left), unified thread (middle), customer sidebar (right). */
export function ChatCenter() {
  const t = useTranslations("Chat");
  const dir = useDirection();
  const links = useInternal((s) => s.links);
  const all = useMemo(() => conversations.map((c) => withLinks(c, links[c.id])), [links]);
  const [filters, setFilters] = useState(emptyFilters);
  const [selectedId, setSelectedId] = useState<string | null>(all[0]?.id ?? null);
  // Channel picked in the customer sidebar; the thread shows only that channel.
  const [channelFilter, setChannelFilter] = useState<Channel | null>(null);
  // Missing channel being linked to a customer (4.4).
  const [linking, setLinking] = useState<{ conversationId: string; channel: Channel } | null>(null);
  const openPanel = useInternal((s) => s.openPanel);
  const cancelReply = useInternal((s) => s.cancelReply);
  const selectConversation = (id: string) => {
    setSelectedId(id);
    setChannelFilter(null);
  };
  // Internal panels and "Replying to …" belong to one conversation.
  useEffect(() => {
    openPanel(null);
    cancelReply();
  }, [selectedId, openPanel, cancelReply]);
  useReplyToast((conversationId, chatId) => {
    setSelectedId(conversationId);
    // Open after the conversation switch has closed the old panel.
    setTimeout(() => openPanel({ view: "chat", chatId }));
  });

  const visible = useMemo(() => filterConversations(all, filters), [all, filters]);
  const openCount = all.filter((c) => c.status !== "resolved").length;
  const selected = all.find((c) => c.id === selectedId) ?? null;
  const linkTarget = all.find((c) => c.id === linking?.conversationId);

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[290px_minmax(0,1fr)_334px] grid-rows-[minmax(0,1fr)] gap-1.5">
      <ConversationList
        conversations={visible}
        openCount={openCount}
        filters={filters}
        onFiltersChange={setFilters}
        selectedId={selectedId}
        onSelect={selectConversation}
      />
      {selected ? (
        <>
          <ConversationThread
            conversation={selected}
            channelFilter={channelFilter}
            onClearFilter={() => setChannelFilter(null)}
          />
          {/* Internal chat panels float over the customer sidebar (Flow 05). */}
          <div className="relative grid min-h-0 grid-rows-[minmax(0,1fr)]">
            <ContactSidebar
              key={selected.id}
              contact={selected.contact}
              tickets={contactTickets[selected.id] ?? []}
              internalChatSlot={<LiveInternalChatSection conversationId={selected.id} />}
              notes={contactNotes[selected.id] ?? []}
              activity={contactActivity[selected.id] ?? []}
              selectedChannel={channelFilter}
              onChannelSelect={(ch) => setChannelFilter((cur) => (cur === ch ? null : ch))}
              onAddConnection={(channel) => setLinking({ conversationId: selected.id, channel })}
            />
            <InternalPanel conversationId={selected.id} />
          </div>
        </>
      ) : (
        <EmptyState
          icon={Messages2}
          title={t("thread.noneTitle")}
          description={t("thread.noneBody")}
          className="col-span-2 rounded-[20px] bg-surface"
        />
      )}
      {linking && linkTarget && (
        <LinkChannel
          conversation={linkTarget}
          channel={linking.channel}
          onClose={() => setLinking((cur) => (cur === linking ? null : cur))}
          // The thread can't stay filtered on a channel that is gone.
          onUndo={(channel) => setChannelFilter((cur) => (cur === channel ? null : cur))}
        />
      )}
      {/* Over the customer sidebar, which is on the left in Arabic. */}
      <Toaster
        dir={dir}
        style={{ fontFamily: "inherit" }}
        position={dir === "rtl" ? "top-left" : "top-right"}
        offset={dir === "rtl" ? { top: 160, left: 24 } : { top: 160, right: 24 }}
      />
    </div>
  );
}
