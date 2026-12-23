"use client";

import { useEffect, type ReactNode } from "react";
import { conversations } from "../data/mock-data";
import { useInternal } from "../lib/internal-store";
import type { Message } from "../lib/types";
import { ConversationThread } from "./conversation-thread";
import { InternalPanel, useReplyToast } from "./internal-chat";

/**
 * A customer's thread inside another module's page (ticket detail, 6.2), with that page's own
 * header and sidebar. Give it `key={id}`.
 */
export function LinkedConversation({
  id,
  name,
  messages,
  header,
  sidebar,
  readOnlyNote,
  onReplySent,
}: {
  id: string;
  name: string;
  messages: Message[];
  header: ReactNode;
  sidebar: ReactNode;
  /** Shown instead of the composer when this user can't answer here. */
  readOnlyNote?: string;
  onReplySent?: () => void;
}) {
  const openPanel = useInternal((s) => s.openPanel);
  const cancelReply = useInternal((s) => s.cancelReply);
  useReplyToast((_, chatId) => openPanel({ view: "chat", chatId }));
  useEffect(() => {
    openPanel(null);
    cancelReply();
  }, [openPanel, cancelReply]);
  // The mock store only knows the Chat center's own conversations, so it gets this one.
  const known = conversations.find((c) => c.id === id)?.messages;
  useEffect(() => {
    if (known || messages.length === 0) return;
    useInternal.setState((s) =>
      s.threads[id] ? s : { threads: { ...s.threads, [id]: messages } },
    );
  }, [id, known, messages]);

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_334px] grid-rows-[minmax(0,1fr)] gap-1.5">
      <ConversationThread
        conversation={{ id, name, messages: known ?? messages }}
        header={header}
        readOnlyNote={readOnlyNote}
        onReplySent={onReplySent}
      />
      <div className="relative grid min-h-0 grid-rows-[minmax(0,1fr)]">
        {sidebar}
        <InternalPanel conversationId={id} />
      </div>
    </div>
  );
}
