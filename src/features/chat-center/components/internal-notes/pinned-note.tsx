"use client";

import { useTranslations } from "next-intl";
import { Stickynote } from "@/components/icons";
import { cn } from "@/lib/utils";
import { teammateById } from "../../data/mock-data";
import type { Message } from "../../lib/types";
import { MentionText } from "./mention-text";
import { noteSurface, noteText } from "./note-card";

type PinnedNote = Extract<Message, { kind: "pinned-note" }>;

/** Chat message pinned into the thread as a note (Figma IC3, 674:21864). */
export function PinnedNoteCard({ note }: { note: PinnedNote }) {
  const t = useTranslations("Chat.internal");
  const author = teammateById(note.authorId);
  return (
    <li className="pt-4">
      <div
        className={cn(
          "flex max-w-[560px] flex-col gap-1.5 rounded-[20px] border border-amber-300 px-3.5 py-2.5",
          noteSurface,
        )}
      >
        <p className={cn("flex items-center gap-1.5 text-[11px] font-medium", noteText)}>
          <Stickynote className="size-3" />
          {t("pinnedFrom", { name: author?.name ?? "" })}
        </p>
        <MentionText text={note.text} className="text-xs text-text-strong" />
      </div>
    </li>
  );
}
