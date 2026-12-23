"use client";

import { useTranslations } from "next-intl";
import { useConversationChats, useInternal } from "../../lib/internal-store";
import type { InternalChat } from "../../lib/types";
import { InternalChatRow } from "../internal-chat";
import { SidebarSection } from "@/components/shared/sidebar-section";

/**
 * Team chats about this customer (Figma "internal chat cart", 2408:78416).
 * With onOpen, a click opens the chat panel and "+" opens the chats list (Flow 05).
 */
export function InternalChatSection({
  chats,
  openChatId,
  onOpen,
  onAdd,
}: {
  chats: InternalChat[];
  openChatId?: string | null;
  onOpen?: (chatId: string) => void;
  onAdd?: () => void;
}) {
  const t = useTranslations("Chat.contact");
  return (
    <SidebarSection
      title={t("internalChat")}
      addLabel={t("add", { item: t("internalChat") })}
      onAdd={onAdd}
      empty={chats.length === 0 && t("empty.internalChat")}
    >
      <div className="flex flex-col gap-2 pt-2">
        {chats.map((c) => (
          <InternalChatRow
            key={c.id}
            chat={c}
            selected={openChatId === c.id}
            onSelect={() => onOpen?.(c.id)}
          />
        ))}
      </div>
    </SidebarSection>
  );
}

/** The section wired to the internal chats store, for the Chat center. */
export function LiveInternalChatSection({ conversationId }: { conversationId: string }) {
  const chats = useConversationChats(conversationId);
  const panel = useInternal((s) => s.panel);
  const openPanel = useInternal((s) => s.openPanel);
  return (
    <InternalChatSection
      chats={chats}
      openChatId={panel?.view === "chat" ? panel.chatId : null}
      onOpen={(chatId) => openPanel({ view: "chat", chatId })}
      onAdd={() => openPanel({ view: "list" })}
    />
  );
}
