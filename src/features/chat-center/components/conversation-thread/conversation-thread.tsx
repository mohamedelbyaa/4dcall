"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, type ReactNode } from "react";
import { Messages2 } from "@/components/icons";
import { EmptyState } from "@/components/shared/empty-state";
import { filterMessages, replyChannel } from "../../lib/filter";
import { useThread } from "../../lib/internal-store";
import { ChatCard } from "../internal-chat";
import { NoteCard, PinnedNoteCard } from "../internal-notes";
import type { Channel, Conversation } from "../../lib/types";
import { CallCard } from "./call-card";
import { ChannelFilterBar } from "./channel-filter-bar";
import { Composer } from "./composer";
import { DaySeparator } from "./day-separator";
import { MessageBubble } from "./message-bubble";
import { ThreadHeader } from "./thread-header";

export interface ConversationThreadProps {
  conversation: Conversation;
  /** Show only this channel's messages (picked in the customer sidebar). */
  channelFilter?: Channel | null;
  onClearFilter?: () => void;
  /** Back button at the start of the header. */
  back?: ReactNode;
}

/** Middle column: header, unified message thread, composer pinned at the bottom. */
export function ConversationThread({
  conversation: c,
  channelFilter = null,
  onClearFilter,
  back,
}: ConversationThreadProps) {
  const t = useTranslations("Chat");
  const items = useThread(c.id, c.messages);
  const messages = filterMessages(items, channelFilter);
  const replyTo = replyChannel(items, channelFilter);
  const listRef = useRef<HTMLOListElement>(null);

  // Open each conversation (and each channel view) at its newest message.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [c.id, channelFilter, items.length]);

  return (
    <section
      aria-label={c.name}
      className="flex min-h-0 flex-col overflow-hidden rounded-[20px] bg-surface"
    >
      <ThreadHeader conversation={c} back={back} />
      {channelFilter && <ChannelFilterBar channel={channelFilter} onClear={onClearFilter} />}

      <ol ref={listRef} className="flex min-h-0 flex-1 flex-col overflow-y-auto p-5">
        {messages.length === 0 && channelFilter ? (
          <li className="m-auto text-[13px] text-text-muted">
            {t("thread.emptyChannel", { channel: t(`contact.channel.${channelFilter}`) })}
          </li>
        ) : messages.length === 0 ? (
          <li className="m-auto">
            <EmptyState
              icon={Messages2}
              title={t("thread.emptyTitle")}
              description={t("thread.emptyBody")}
            />
          </li>
        ) : (
          messages.map((m, i) =>
            m.kind === "day" ? (
              <DaySeparator key={m.id} message={m} first={i === 0} />
            ) : m.kind === "call" ? (
              <CallCard key={m.id} message={m} />
            ) : m.kind === "note" ? (
              <NoteCard key={m.id} conversationId={c.id} note={m} />
            ) : m.kind === "pinned-note" ? (
              <PinnedNoteCard key={m.id} note={m} />
            ) : m.kind === "internal-chat" ? (
              <ChatCard key={m.id} chatId={m.chatId} />
            ) : (
              <MessageBubble key={m.id} message={m} />
            ),
          )
        )}
      </ol>

      {/* key: an unsent text never carries over to another customer. */}
      <Composer
        key={c.id}
        conversationId={c.id}
        replyChannel={replyTo}
        onReplySent={() => {
          // Sent on another channel than the one shown: show the whole thread so it's visible.
          if (channelFilter && channelFilter !== replyTo) onClearFilter?.();
        }}
      />
    </section>
  );
}
