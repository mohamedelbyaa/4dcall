"use client";

import { useTranslations } from "next-intl";
import type { FormEvent, KeyboardEvent } from "react";
import { Add, EyeSlash, MessageText, Paperclip2 } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { conversations, currentUserId, teammateById, teammates } from "../../data/mock-data";
import { useInternal, type ComposerMode } from "../../lib/internal-store";
import { mentionedTeammates } from "../../lib/mentions";
import { MentionPicker, useMentionInput } from "../internal-notes";
import { noteSurface, noteText } from "../internal-notes/note-card";

/** Indigo of internal chat (Figma #6366f1 = indigo/500 of the design-system scale). */
export const chatText = "text-indigo-500";

const tabClass: Record<ComposerMode, string> = {
  reply: "data-[state=active]:bg-surface-muted data-[state=active]:text-text-strong",
  note: cn(
    "data-[state=active]:bg-warning-bg dark:data-[state=active]:bg-amber-950",
    "data-[state=active]:text-warning dark:data-[state=active]:text-amber-400",
  ),
  chat: "data-[state=active]:bg-indigo-500/10 data-[state=active]:text-indigo-500 dark:data-[state=active]:bg-indigo-500/15",
};

/**
 * Composer pinned to the bottom of the thread (Flow 05, EO1): one composer, three tabs.
 * Colour, label and send button always say where the message goes:
 * Reply → customer · Internal note → team only (amber) · Internal chat → private team chat (indigo).
 */
export function Composer({ conversationId }: { conversationId: string }) {
  const t = useTranslations("Chat");
  const ti = useTranslations("Chat.internal");
  const mode = useInternal((s) => s.composerMode);
  const setMode = useInternal((s) => s.setComposerMode);
  const replyTo = useInternal((s) =>
    s.replyTo?.conversationId === conversationId ? s.replyTo : null,
  );
  const cancelReply = useInternal((s) => s.cancelReply);
  const addNote = useInternal((s) => s.addNote);
  const startChat = useInternal((s) => s.startChat);
  const replyAuthor = useInternal((s) => {
    if (!replyTo) return undefined;
    const items =
      s.threads[conversationId] ?? conversations.find((c) => c.id === conversationId)?.messages;
    const note = items?.find((m) => m.kind === "note" && m.id === replyTo.noteId);
    return note?.kind === "note" ? teammateById(note.authorId) : undefined;
  });

  const input = useMentionInput<HTMLTextAreaElement>();
  const text = input.value.trim();
  const invited =
    mode === "chat"
      ? mentionedTeammates(text, teammates).filter((m) => m.id !== currentUserId)
      : [];
  const canSend = mode === "reply" || (mode === "note" ? text.length > 0 : invited.length > 0);

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (!canSend) return;
    if (mode === "note") addNote(conversationId, text);
    if (mode === "chat") startChat(conversationId, text);
    if (mode !== "reply") input.reset();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (input.onKeyDown(e)) return;
    if (e.key === "Enter" && !e.shiftKey && mode !== "reply") {
      e.preventDefault();
      submit();
    }
  };

  const placeholder =
    mode === "note"
      ? ti("notePlaceholder")
      : mode === "chat"
        ? ti("chatPlaceholder")
        : t("composer.placeholder");

  return (
    <div className="px-2.5 pb-2.5">
      <form
        onSubmit={submit}
        className="relative flex flex-col overflow-visible rounded-[28px] border border-line bg-surface-raised dark:border-transparent"
      >
        {input.picker.open && (
          <MentionPicker
            id={input.picker.id}
            options={input.picker.options}
            active={input.picker.active}
            onPick={input.picker.pick}
            onHover={input.picker.setActive}
            className="absolute start-4 bottom-full mb-2"
          />
        )}

        <div className="flex items-center gap-1 ps-2 pe-4 pt-2 pb-1.5">
          <Tabs value={mode} onValueChange={(v) => setMode(v as ComposerMode)}>
            <TabsList variant="line" className="h-7 gap-1 p-0" aria-label={ti("composerTabs")}>
              {(["reply", "note", "chat"] as const).map((m) => (
                <TabsTrigger
                  key={m}
                  value={m}
                  className={cn(
                    "h-7 flex-none rounded-lg px-3 text-xs font-medium text-text-muted after:hidden",
                    tabClass[m],
                  )}
                >
                  {m !== "reply" && <EyeSlash className="size-3.5" />}
                  {ti(`tab.${m}`)}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          {mode !== "reply" && (
            <p
              className={cn("ms-auto truncate text-[11px]", mode === "note" ? noteText : chatText)}
            >
              {mode === "note" ? ti("noteHint") : ti("chatHint")}
            </p>
          )}
        </div>

        <div
          className={cn(
            "flex flex-col gap-2.5 rounded-b-[27px] px-3.5 pt-2.5 pb-3",
            mode === "note" && cn(noteSurface, "border-t border-amber-300"),
            mode === "chat" && "border-t border-line",
          )}
        >
          {replyTo && mode === "note" && (
            <p className={cn("flex items-center gap-2 text-[11px] font-medium", noteText)}>
              {ti("replyingTo", { name: replyAuthor?.name ?? "" })}
              <button
                type="button"
                onClick={cancelReply}
                className="underline-offset-2 hover:underline"
              >
                {ti("cancel")}
              </button>
            </p>
          )}
          <label className="sr-only" htmlFor="composer">
            {placeholder}
          </label>
          <textarea
            id="composer"
            rows={2}
            placeholder={placeholder}
            {...input.inputProps}
            onKeyDown={onKeyDown}
            className="min-h-[42px] resize-none bg-transparent text-[13px] leading-[1.6] text-text-strong outline-none placeholder:text-text-muted"
          />
          <div className="flex items-center gap-2 border-t border-line pt-3">
            {mode === "reply" ? (
              <button
                type="button"
                aria-label={t("composer.add")}
                className="inline-flex size-[30px] items-center justify-center rounded-lg text-text-muted hover:bg-surface-muted"
              >
                <Add className="size-4" />
              </button>
            ) : (
              <button
                type="button"
                aria-label={ti("mention")}
                onClick={input.openPicker}
                className={cn(
                  "inline-flex size-[30px] items-center justify-center rounded-lg bg-surface text-sm font-medium hover:bg-surface-muted",
                  mode === "note" ? noteText : chatText,
                )}
              >
                @
              </button>
            )}
            <button
              type="button"
              aria-label={t("composer.attach")}
              className={cn(
                "inline-flex size-[30px] items-center justify-center rounded-lg text-text-muted hover:bg-surface-muted",
                mode !== "reply" && "bg-surface",
                mode === "note" && noteText,
              )}
            >
              <Paperclip2 className="size-4" />
            </button>
            <span className="flex-1" />
            {mode === "reply" && (
              <Button type="submit" className="h-10 rounded-lg px-4 text-sm font-semibold">
                {t("composer.send")}
              </Button>
            )}
            {mode === "note" && (
              <Button
                type="submit"
                variant="secondary"
                disabled={!canSend}
                className="h-8 rounded-lg bg-amber-600 px-3.5 text-[13px] text-white hover:bg-amber-600/90"
              >
                <EyeSlash className="size-3.5" />
                {replyTo ? ti("addReply") : ti("addNote")}
              </Button>
            )}
            {mode === "chat" && (
              <Button
                type="submit"
                variant="secondary"
                disabled={!canSend}
                className="h-8 rounded-lg bg-indigo-500 px-3.5 text-[13px] text-white hover:bg-indigo-500/90"
              >
                <MessageText className="size-3.5" />
                {invited.length > 0
                  ? ti("startChatWith", { name: invited[0].name.split(" ")[0] })
                  : ti("startChat")}
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
