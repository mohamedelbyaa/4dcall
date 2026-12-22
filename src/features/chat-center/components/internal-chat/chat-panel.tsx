"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, type FormEvent, type KeyboardEvent } from "react";
import { Add, ArrowLeft, EyeSlash, Send2 } from "@/components/icons";
import { useInternal } from "../../lib/internal-store";
import { TeamAvatarStack } from "../contact-sidebar/team-avatar";
import { useMentionInput } from "../../hooks/use-mention-input";
import { MentionPicker } from "../internal-notes";
import { AddMenu } from "../conversation-thread/add-menu";
import { noteText } from "../internal-notes/note-card";
import { cn } from "@/lib/utils";
import { ChatMessage } from "./chat-message";
import { chatMembers } from "./lib";
import { PanelDragHandle, PanelShell } from "./panel-shell";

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
  const input = useMentionInput<HTMLTextAreaElement>({ maxHeight: 120 });
  const listRef = useRef<HTMLOListElement>(null);
  const count = chat?.messages.length ?? 0;

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [count]);

  if (!chat) return null;

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    send(conversationId, chatId, text);
    input.reset();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (input.onKeyDown(e)) return;
    // Enter sends, Shift+Enter adds a line (same as the main composer).
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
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
          <div className="ms-auto flex items-center gap-2">
            <PanelDragHandle />
            <button
              type="button"
              aria-label={t("close")}
              onClick={() => openPanel(null)}
              className="rounded text-text-muted hover:text-text-strong"
            >
              <Add className="size-4 rotate-45" />
            </button>
          </div>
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

      {/* Same pill input as the main composer in Internal chat mode (Figma 2499:64882). */}
      <form onSubmit={submit} className="flex items-end gap-1 px-3 pt-2.5 pb-3">
        <AddMenu inputId={`chat-${chatId}`} onEmoji={input.insertText} />
        <div className="relative flex min-h-12 min-w-0 flex-1 items-end gap-2 rounded-[24px] bg-field py-1 ps-4 pe-1 ring-1 ring-indigo-500">
          {input.picker.open && (
            <MentionPicker
              id={input.picker.id}
              options={input.picker.options}
              active={input.picker.active}
              onPick={input.picker.pick}
              onHover={input.picker.setActive}
              className="absolute start-0 bottom-full mb-2"
            />
          )}
          <label className="sr-only" htmlFor={`chat-${chatId}`}>
            {t("chatInput")}
          </label>
          <textarea
            id={`chat-${chatId}`}
            rows={1}
            placeholder={t("chatInput")}
            autoComplete="off"
            {...input.inputProps}
            onKeyDown={onKeyDown}
            className="my-[9px] min-w-0 flex-1 resize-none bg-transparent text-[13px] leading-[22px] text-text-strong outline-none placeholder:text-text-muted"
          />
          <button
            type="button"
            aria-label={t("mention")}
            onClick={input.openPicker}
            className={cn(
              "mb-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-field text-base leading-none hover:bg-line",
              noteText,
            )}
          >
            @
          </button>
          <button
            type="submit"
            aria-label={t("send")}
            disabled={!input.value.trim()}
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-indigo-500 text-neutral-50 hover:bg-indigo-500/90 disabled:cursor-not-allowed"
          >
            <Send2 className="size-5 rtl:-scale-x-100" />
          </button>
        </div>
      </form>
    </PanelShell>
  );
}
