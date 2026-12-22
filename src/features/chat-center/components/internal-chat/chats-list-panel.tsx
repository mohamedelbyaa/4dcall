"use client";

import { useTranslations } from "next-intl";
import { Add, EyeSlash } from "@/components/icons";
import { EmptyLine } from "@/components/shared/empty-state";
import { useConversationChats, useInternal } from "../../lib/internal-store";
import { InternalChatRow } from "./internal-chat-row";
import { PanelDragHandle, PanelShell } from "./panel-shell";

/** All internal chats of this conversation (Figma IC4, 674:22680), plus "New internal chat". */
export function ChatsListPanel({ conversationId }: { conversationId: string }) {
  const t = useTranslations("Chat.internal");
  const chats = useConversationChats(conversationId);
  const openPanel = useInternal((s) => s.openPanel);
  const setMode = useInternal((s) => s.setComposerMode);

  return (
    <PanelShell label={t("chats")}>
      <header className="flex items-center gap-2 px-4 py-3.5">
        <EyeSlash className="size-4 text-indigo-500" />
        <h2 className="min-w-0 flex-1 font-sans text-base font-semibold text-text-strong">
          {t("chats")}
        </h2>
        <PanelDragHandle />
        <button
          type="button"
          aria-label={t("close")}
          onClick={() => openPanel(null)}
          className="rounded text-text-muted hover:text-text-strong"
        >
          <Add className="size-4 rotate-45" />
        </button>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-3 pt-1 pb-3">
        {chats.length === 0 && <EmptyLine>{t("noChats")}</EmptyLine>}
        {chats.map((c) => (
          <InternalChatRow
            key={c.id}
            chat={c}
            onSelect={() => openPanel({ view: "chat", chatId: c.id })}
            filled
          />
        ))}
        <button
          type="button"
          onClick={() => {
            openPanel(null);
            setMode("chat");
            requestAnimationFrame(() => document.getElementById("composer")?.focus());
          }}
          className="flex items-center justify-center gap-1.5 rounded-[10px] border border-dashed border-indigo-500/60 py-2.5 text-xs text-indigo-500 hover:bg-indigo-500/5"
        >
          <Add className="size-3.5" />
          {t("newChat")}
        </button>
      </div>
    </PanelShell>
  );
}
