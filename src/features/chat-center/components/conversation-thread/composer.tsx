"use client";

import { useTranslations } from "next-intl";
import type { FormEvent } from "react";
import { MessageText, Note1 } from "@/components/icons";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { conversations, currentUserId, teammateById, teammates } from "../../data/mock-data";
import { useInternal, type ComposerMode } from "../../lib/internal-store";
import { mentionedTeammates } from "../../lib/mentions";
import type { Channel } from "../../lib/types";
import { useMentionInput } from "../../hooks/use-mention-input";
import { noteText } from "../internal-notes/note-card";
import { chatFieldStyle, MessageField } from "../message-field";
import { AddMenu } from "./add-menu";

/** Indigo of internal chat (Figma #6366f1 = indigo/500 of the design-system scale). */
export const chatText = "text-indigo-500";

/** The text box grows with the text up to about 5 lines, then scrolls. */
const MAX_INPUT_HEIGHT = 120;

/** Field ring and send button per destination, so a note never looks like a customer reply. */
const modeStyle: Record<ComposerMode, { field: string; send: string }> = {
  reply: { field: "", send: "bg-brand text-neutral-50" },
  note: {
    field: "ring-1 ring-amber-300 dark:ring-amber-700",
    send: "bg-amber-600 text-neutral-50 hover:bg-amber-600/90",
  },
  chat: chatFieldStyle,
};

/**
 * One-line composer pinned to the bottom of the thread (owner proposal, Figma 2492:222970):
 * tabs above, "+" menu, pill field that grows, round send button.
 * Three destinations (Flow 05, EO1): Reply → customer · Internal note → team only ·
 * Internal chat → private team chat. Placeholder, hint, ring and send colour say which.
 */
export function Composer({
  conversationId,
  replyChannel,
  canReply = true,
  onReplySent,
}: {
  conversationId: string;
  /** Channel a customer reply goes out on. null = no text channel, so Reply can't send. */
  replyChannel: Channel | null;
  /** False once the conversation belongs to someone else: notes and internal chats only. */
  canReply?: boolean;
  onReplySent?: () => void;
}) {
  const t = useTranslations("Chat");
  const ti = useTranslations("Chat.internal");
  const picked = useInternal((s) => s.composerMode);
  const mode = picked === "reply" && !canReply ? "note" : picked;
  const setMode = useInternal((s) => s.setComposerMode);
  const replyTo = useInternal((s) =>
    s.replyTo?.conversationId === conversationId ? s.replyTo : null,
  );
  const cancelReply = useInternal((s) => s.cancelReply);
  const sendReply = useInternal((s) => s.sendReply);
  const addNote = useInternal((s) => s.addNote);
  const startChat = useInternal((s) => s.startChat);
  const replyAuthor = useInternal((s) => {
    if (!replyTo) return undefined;
    const items =
      s.threads[conversationId] ?? conversations.find((c) => c.id === conversationId)?.messages;
    const note = items?.find((m) => m.kind === "note" && m.id === replyTo.noteId);
    return note?.kind === "note" ? teammateById(note.authorId) : undefined;
  });

  const input = useMentionInput<HTMLTextAreaElement>({ maxHeight: MAX_INPUT_HEIGHT });
  const text = input.value.trim();
  const invited =
    mode === "chat"
      ? mentionedTeammates(text, teammates).filter((m) => m.id !== currentUserId)
      : [];
  const noChannel = mode === "reply" && !replyChannel;
  const canSend = mode === "chat" ? invited.length > 0 : text.length > 0 && !noChannel;

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (!canSend) return;
    if (mode === "note") addNote(conversationId, text);
    if (mode === "chat") startChat(conversationId, text);
    if (mode === "reply" && replyChannel) {
      sendReply(conversationId, text, replyChannel);
      onReplySent?.();
    }
    input.reset();
  };

  const placeholder =
    mode === "note"
      ? ti("notePlaceholder")
      : mode === "chat"
        ? ti("chatPlaceholder")
        : t(noChannel ? "composer.noChannel" : "composer.placeholder");
  const sendLabel =
    mode === "note"
      ? replyTo
        ? ti("addReply")
        : ti("addNote")
      : mode === "chat"
        ? invited.length > 0
          ? ti("startChatWith", { name: invited[0].name.split(" ")[0] })
          : ti("startChat")
        : t("composer.send");

  return (
    <form onSubmit={submit} className="flex flex-col gap-1 px-2.5 pb-4">
      <div className="flex min-h-[42px] items-center gap-1 ps-[54px] pe-4 pt-2 pb-1.5">
        <Tabs value={mode} onValueChange={(v) => setMode(v as ComposerMode)}>
          <TabsList
            data-tour="note"
            variant="line"
            className="h-[33px] gap-1 p-0"
            aria-label={ti("composerTabs")}
          >
            {(canReply ? (["reply", "note", "chat"] as const) : (["note", "chat"] as const)).map(
              (m) => (
                <TabsTrigger
                  key={m}
                  value={m}
                  className="h-[33px] flex-none gap-1.5 rounded-lg px-3 text-[13px] font-normal text-text-muted after:hidden data-[state=active]:bg-surface-muted data-[state=active]:text-text-strong dark:data-[state=active]:bg-surface-muted"
                >
                  {m === "note" && <Note1 className="size-[18px]" />}
                  {m === "chat" && <MessageText className="size-[18px]" />}
                  {ti(`tab.${m}`)}
                </TabsTrigger>
              ),
            )}
          </TabsList>
        </Tabs>
        {mode !== "reply" && (
          <p className={cn("ms-auto truncate text-[11px]", mode === "note" ? noteText : chatText)}>
            {replyTo && mode === "note" ? (
              <>
                {ti("replyingTo", { name: replyAuthor?.name ?? "" })}{" "}
                <button
                  type="button"
                  onClick={cancelReply}
                  className="font-medium underline-offset-2 hover:underline"
                >
                  {ti("cancel")}
                </button>
              </>
            ) : mode === "note" ? (
              ti("noteHint")
            ) : (
              ti("chatHint")
            )}
          </p>
        )}
      </div>

      <div data-tour="reply" className="flex items-end gap-1">
        <AddMenu
          inputId="composer"
          onEmoji={input.insertText}
          quickReplies
          template={mode === "reply"}
        />

        <MessageField
          id="composer"
          label={placeholder}
          sendLabel={sendLabel}
          input={input}
          onSubmit={submit}
          canSend={canSend}
          readOnly={noChannel}
          mentions={mode !== "reply"}
          fieldClassName={modeStyle[mode].field}
          sendClassName={modeStyle[mode].send}
        />
      </div>
    </form>
  );
}
