"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { filterMessages } from "../../lib/filter";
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
}

/** Middle column: header, unified message thread, composer pinned at the bottom. */
export function ConversationThread({
  conversation: c,
  channelFilter = null,
  onClearFilter,
}: ConversationThreadProps) {
  const t = useTranslations("Chat");
  const messages = filterMessages(c.messages, channelFilter);
  const listRef = useRef<HTMLOListElement>(null);

  // Open each conversation (and each channel view) at its newest message.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [c.id, channelFilter]);

  return (
    <section
      aria-label={c.name}
      className="flex min-h-0 flex-col overflow-hidden rounded-[32px] bg-surface"
    >
      <ThreadHeader conversation={c} />
      {channelFilter && <ChannelFilterBar channel={channelFilter} onClear={onClearFilter} />}

      <ol ref={listRef} className="flex min-h-0 flex-1 flex-col overflow-y-auto p-5">
        {messages.length === 0 && channelFilter ? (
          <li className="m-auto text-sm text-text-muted">
            {t("thread.emptyChannel", { channel: t(`contact.channel.${channelFilter}`) })}
          </li>
        ) : (
          messages.map((m, i) =>
            m.kind === "day" ? (
              <DaySeparator key={m.id} message={m} first={i === 0} />
            ) : m.kind === "call" ? (
              <CallCard key={m.id} message={m} />
            ) : (
              <MessageBubble key={m.id} message={m} />
            ),
          )
        )}
      </ol>

      <Composer />
    </section>
  );
}
