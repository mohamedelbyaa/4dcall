"use client";

import { useInternal } from "../../lib/internal-store";
import { ChatPanel } from "./chat-panel";
import { ChatsListPanel } from "./chats-list-panel";

/** Whatever internal panel is open over the customer sidebar (Flow 05, owner choice 21 Dec 2026). */
export function InternalPanel({ conversationId }: { conversationId: string }) {
  const panel = useInternal((s) => s.panel);
  if (!panel) return null;
  return panel.view === "list" ? (
    <ChatsListPanel conversationId={conversationId} />
  ) : (
    <ChatPanel key={panel.chatId} conversationId={conversationId} chatId={panel.chatId} />
  );
}
