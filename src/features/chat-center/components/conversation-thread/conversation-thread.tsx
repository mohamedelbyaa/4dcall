"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, type ReactNode } from "react";
import { Messages2 } from "@/components/icons";
import { EmptyState } from "@/components/shared/empty-state";
import { filterMessages, replyChannel } from "../../lib/filter";
import { useAssignment, useThread } from "../../lib/internal-store";
import { ChatCard } from "../internal-chat";
import { NoteCard, PinnedNoteCard } from "../internal-notes";
import type { Channel, Conversation } from "../../lib/types";
import { AssignedBanner } from "../assign/assigned-banner";
import { TransferEvent } from "../assign/transfer-event";
import { CallCard } from "./call-card";
import { ChannelFilterBar } from "./channel-filter-bar";
import { Composer } from "./composer";
import { DaySeparator } from "./day-separator";
import { MessageBubble } from "./message-bubble";

export interface ConversationThreadProps {
  conversation: Pick<Conversation, "id" | "name" | "messages">;
  header: ReactNode;
  /** Show only this channel's messages (picked in the customer sidebar). */
  channelFilter?: Channel | null;
  onClearFilter?: () => void;
  /** Shown instead of the composer when this user can't answer here. */
  readOnlyNote?: string;
  onReplySent?: () => void;
}

/** Middle column: header, unified message thread, composer pinned at the bottom. */
export function ConversationThread({
  conversation: c,
  header,
  channelFilter = null,
  onClearFilter,
  readOnlyNote,
  onReplySent,
}: ConversationThreadProps) {
  const t = useTranslations("Chat");
  const items = useThread(c.id, c.messages);
  const messages = filterMessages(items, channelFilter);
  const replyTo = replyChannel(items, channelFilter);
  const { to, transferred } = useAssignment(c.id);
  const listRef = useRef<HTMLOListElement>(null);

  // Open each conversation (and each channel view) at its newest message.
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const toEnd = () => (el.scrollTop = el.scrollHeight);
    toEnd();
    if (el.clientHeight) return;
    // A route with a loading state hydrates before it is shown: scroll once it has a size.
    const shown = new ResizeObserver(() => {
      if (!el.clientHeight) return;
      toEnd();
      shown.disconnect();
    });
    shown.observe(el);
    return () => shown.disconnect();
  }, [c.id, channelFilter, items.length]);

  return (
    <section
      data-tour="thread"
      aria-label={c.name}
      className="flex min-h-0 flex-col overflow-hidden rounded-[20px] bg-surface"
    >
      {header}
      {transferred && to && <AssignedBanner conversationId={c.id} />}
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
            ) : m.kind === "transfer" ? (
              <TransferEvent key={m.id} event={m} />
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

      {readOnlyNote ? (
        <p className="border-t border-line px-5 py-4 text-center text-mini text-text-muted">
          {readOnlyNote}
        </p>
      ) : (
        // key: an unsent text never carries over to another customer.
        <Composer
          key={c.id}
          conversationId={c.id}
          replyChannel={replyTo}
          canReply={!transferred}
          onReplySent={() => {
            // Sent on another channel than the one shown: show the whole thread so it's visible.
            if (channelFilter && channelFilter !== replyTo) onClearFilter?.();
            onReplySent?.();
          }}
        />
      )}
    </section>
  );
}
