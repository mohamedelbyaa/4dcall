"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { conversations, teammateById } from "../../data/mock-data";
import { useInternal } from "../../lib/internal-store";
import { TeamAvatar } from "../contact-sidebar/team-avatar";

/**
 * "Omar replied in internal chat" (Figma IC5, 674:23460). Shown when a teammate answers
 * while that chat's panel is closed; "Open" opens it.
 */
export function useReplyToast(onOpen: (conversationId: string, chatId: string) => void) {
  const t = useTranslations("Chat.internal");
  const event = useInternal((s) => s.lastReply);
  const chats = useInternal((s) => s.chats);

  // An answer from before this screen opened was already announced.
  const seen = useRef(event?.key);

  useEffect(() => {
    if (!event || event.key === seen.current) return;
    const author = teammateById(event.authorId);
    const chat = chats.find((c) => c.id === event.chatId);
    const customer = conversations.find((c) => c.id === event.conversationId)?.name ?? "";
    if (!author || !chat) return;
    toast.custom(
      (id) => (
        <div
          role="status"
          className="flex w-[356px] items-center gap-3 rounded-xl bg-slate-900 p-3 shadow-[0_8px_32px_rgba(15,23,41,0.25)]"
        >
          <TeamAvatar member={author} size="md" />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="truncate text-sm text-white">
              {t.rich("replied", {
                name: author.name.split(" ")[0],
                b: (chunks) => <span className="font-semibold">{chunks}</span>,
              })}
            </p>
            <p className="truncate text-xs text-slate-300">
              {customer} · {chat.title}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onOpen(event.conversationId, event.chatId);
              toast.dismiss(id);
            }}
            className="text-[13px] font-medium text-indigo-300 hover:underline"
          >
            {t("open")}
          </button>
        </div>
      ),
      { id: `reply-${event.key}`, duration: 6000 },
    );
    // Only a new event shows a toast; later chat changes must not repeat it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event?.key]);
}
