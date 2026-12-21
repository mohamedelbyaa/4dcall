"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Back, EyeSlash } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { currentUserId, teammateById } from "../../data/mock-data";
import { useInternal } from "../../lib/internal-store";
import type { Message, NoteReply } from "../../lib/types";
import { TeamAvatar } from "../contact-sidebar/team-avatar";
import { MentionText } from "./mention-text";

type NoteMessage = Extract<Message, { kind: "note" }>;

/** Amber look of team-only items (Figma status/warning subtle + foreground). */
export const noteSurface = "bg-warning-bg dark:bg-amber-950";
export const noteText = "text-warning dark:text-amber-400";

/** Minutes left to edit, counted on the client only (server and client clocks differ). */
function useMinutesLeft(until?: number) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (!until) return;
    const tick = () => setLeft(Math.max(0, Math.ceil((until - Date.now()) / 60_000)));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, [until]);
  return left;
}

function NoteHead({
  authorId,
  time,
  internal,
}: {
  authorId: string;
  time: string;
  internal?: boolean;
}) {
  const t = useTranslations("Chat.internal");
  const author = teammateById(authorId);
  return (
    <div className="flex items-center gap-2">
      {author && <TeamAvatar member={author} size="xs" />}
      <span className="truncate text-xs font-medium text-text-strong">{author?.name}</span>
      {internal && (
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium",
            noteSurface,
            noteText,
          )}
        >
          <EyeSlash className="size-[11px]" />
          {t("internalLabel")}
        </span>
      )}
      <span className="ms-auto shrink-0 text-[11px] text-text-muted">
        <bdi>{time}</bdi>
      </span>
    </div>
  );
}

function Reply({ reply }: { reply: NoteReply }) {
  return (
    <div className={cn("flex flex-col gap-2 rounded-[20px] px-3.5 py-3", noteSurface)}>
      <NoteHead authorId={reply.authorId} time={reply.time} internal />
      <MentionText text={reply.text} className="text-[13px] leading-[1.6] text-text-strong" />
    </div>
  );
}

/** Internal note in the thread (Figma IN3, 672:21492 / 671:82930): author, text with mentions, Reply / Edit, replies. */
export function NoteCard({ conversationId, note }: { conversationId: string; note: NoteMessage }) {
  const t = useTranslations("Chat.internal");
  const startReply = useInternal((s) => s.startReply);
  const editNote = useInternal((s) => s.editNote);
  const replying = useInternal(
    (s) => s.replyTo?.conversationId === conversationId && s.replyTo.noteId === note.id,
  );
  const minutesLeft = useMinutesLeft(note.editableUntil);
  const canEdit = note.authorId === currentUserId && minutesLeft !== null && minutesLeft > 0;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(note.text);

  const save = () => {
    if (draft.trim()) editNote(conversationId, note.id, draft.trim());
    setEditing(false);
  };

  return (
    <li className="flex flex-col gap-2 pt-4" aria-label={t("noteLabel")}>
      <div
        className={cn(
          "flex max-w-[560px] flex-col gap-2 rounded-[20px] px-3.5 py-3",
          noteSurface,
          replying && "ring-1 ring-amber-300",
        )}
      >
        <NoteHead authorId={note.authorId} time={note.time} />
        {editing ? (
          <div className="flex flex-col gap-2">
            <label className="sr-only" htmlFor={`edit-${note.id}`}>
              {t("editNote")}
            </label>
            <textarea
              id={`edit-${note.id}`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  save();
                }
                if (e.key === "Escape") setEditing(false);
              }}
              rows={2}
              autoFocus
              className="resize-none rounded-lg border border-amber-300 bg-surface px-3 py-2 text-[13px] text-text-strong outline-none focus-visible:ring-2 focus-visible:ring-amber-300/50"
            />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
                {t("cancel")}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={save}
                className="bg-amber-600 text-white hover:bg-amber-600/90"
              >
                {t("save")}
              </Button>
            </div>
          </div>
        ) : (
          <MentionText text={note.text} className="text-[13px] leading-[1.6] text-text-strong" />
        )}
        {!editing && (
          <div className={cn("flex items-center gap-3.5 text-[11px] font-medium", noteText)}>
            <button
              type="button"
              onClick={() => startReply(conversationId, note.id)}
              className="inline-flex items-center gap-1 rounded hover:underline"
            >
              <Back className="size-3" />
              {t("reply")}
            </button>
            {canEdit && (
              <button
                type="button"
                onClick={() => {
                  setDraft(note.text);
                  setEditing(true);
                }}
                className="rounded hover:underline"
              >
                {t("edit")} · {t("minutes", { count: minutesLeft })}
              </button>
            )}
          </div>
        )}
      </div>
      {note.replies && note.replies.length > 0 && (
        <div className="ms-5 flex max-w-[540px] flex-col gap-2 border-s-2 border-amber-300 ps-3">
          {note.replies.map((r) => (
            <Reply key={r.id} reply={r} />
          ))}
        </div>
      )}
    </li>
  );
}
