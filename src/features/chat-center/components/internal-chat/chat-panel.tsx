"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, type FormEvent } from "react";
import { Add, ArrowLeft, EyeSlash, Send2 } from "@/components/icons";
import { useInternal } from "../../lib/internal-store";
import { TeamAvatarStack } from "../contact-sidebar/team-avatar";
import { MentionPicker, useMentionInput } from "../internal-notes";
import { ChatMessage } from "./chat-message";
import { chatMembers } from "./lib";
import { PanelShell } from "./panel-shell";

/**
 * Internal chat panel over the customer sidebar (Figma IC2 674:21044, IC3 674:21864):
 * team messages, "@ to add someone", pin a message into the thread as a note.
 */
export function ChatPanel({ conversationId, chatId }: { conversationId: string; chatId: string }) {
  const t = useTranslations("Chat.internal");
  const chat = useInternal((s) => s.chats.find((c) => c.id === chatId));
  const thread = useInternal((s) => s.threads[conversationId]);
  const openPanel = useInternal((s) => s.openPanel);
  const send = useInternal((s) => s.sendChatMessage);
  const pin = useInternal((s) => s.pinMessage);
  const input = useMentionInput<HTMLInputElement>();
  const listRef = useRef<HTMLOListElement>(null);
  const count = chat?.messages.length ?? 0;

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [count]);

  if (!chat) return null;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    send(conversationId, chatId, text);
    input.reset();
  };

  const pinnedIds = new Set(
    (thread ?? []).filter((m) => m.kind === "pinned-note").map((m) => m.id.replace(/^pin-/, "")),
  );

  return (
    <PanelShell label={t("chatPanel", { title: chat.title })}>
      <header className="flex flex-col gap-2 border-b border-line bg-surface-muted px-4 pt-3.5 pb-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label={t("backToList")}
            onClick={() => openPanel({ view: "list" })}
            className="rounded text-text-muted hover:text-text-strong"
          >
            <ArrowLeft className="size-4 rtl:rotate-180" />
          </button>
          <span className="flex items-center gap-2 text-xs font-medium text-indigo-500">
            <EyeSlash className="size-3.5" />
            {t("chat")}
          </span>
          <button
            type="button"
            aria-label={t("close")}
            onClick={() => openPanel(null)}
            className="ms-auto rounded text-text-muted hover:text-text-strong"
          >
            <Add className="size-4 rotate-45" />
          </button>
        </div>
        <div className="flex items-center gap-2.5">
          <h2 className="min-w-0 flex-1 truncate font-sans text-base font-semibold text-text-strong">
            {chat.title}
          </h2>
          <TeamAvatarStack members={chatMembers(chat)} size="md" />
        </div>
      </header>

      <ol
        ref={listRef}
        className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto bg-page p-3.5"
      >
        {chat.messages.map((m) => (
          <ChatMessage
            key={m.id}
            message={m}
            pinned={pinnedIds.has(m.id)}
            onPin={m.kind === "text" ? () => pin(conversationId, chatId, m.id) : undefined}
          />
        ))}
      </ol>

      <form onSubmit={submit} className="relative px-3 pt-2.5 pb-3">
        {input.picker.open && (
          <MentionPicker
            id={input.picker.id}
            options={input.picker.options}
            active={input.picker.active}
            onPick={input.picker.pick}
            onHover={input.picker.setActive}
            className="absolute start-3 bottom-full"
          />
        )}
        <div className="flex items-center gap-2 rounded-2xl border border-teal-200 px-3 py-2.5 focus-within:ring-2 focus-within:ring-teal-200/60 dark:border-teal-600 dark:focus-within:ring-teal-600/40">
          <label className="sr-only" htmlFor={`chat-${chatId}`}>
            {t("chatInput")}
          </label>
          <input
            id={`chat-${chatId}`}
            placeholder={t("chatInput")}
            autoComplete="off"
            {...input.inputProps}
            onKeyDown={(e) => input.onKeyDown(e)}
            className="min-w-0 flex-1 bg-transparent text-xs text-text-strong outline-none placeholder:text-text-muted"
          />
          <button
            type="button"
            aria-label={t("mention")}
            onClick={input.openPicker}
            className="text-sm text-text-muted hover:text-text-strong"
          >
            @
          </button>
          <button
            type="submit"
            aria-label={t("send")}
            disabled={!input.value.trim()}
            className="flex size-[30px] items-center justify-center rounded-lg bg-indigo-500 text-white hover:bg-indigo-500/90 disabled:opacity-50"
          >
            <Send2 className="size-3.5 rtl:-scale-x-100" />
          </button>
        </div>
      </form>
    </PanelShell>
  );
}
