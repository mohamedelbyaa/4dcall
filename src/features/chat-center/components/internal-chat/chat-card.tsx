"use client";

import { useTranslations } from "next-intl";
import { EyeSlash } from "@/components/icons";
import { cn } from "@/lib/utils";
import { useInternal } from "../../lib/internal-store";
import { TeamAvatarStack } from "../contact-sidebar/team-avatar";
import { MentionText } from "../internal-notes";
import { chatMembers, lastMessage, textCount } from "./lib";

/**
 * Internal chat card in the thread (Figma IC1, 674:20288): dashed indigo while closed,
 * solid while its panel is open. Click opens the panel over the customer sidebar.
 */
export function ChatCard({ chatId }: { chatId: string }) {
  const t = useTranslations("Chat.internal");
  const chat = useInternal((s) => s.chats.find((c) => c.id === chatId));
  const open = useInternal((s) => s.panel?.view === "chat" && s.panel.chatId === chatId);
  const openPanel = useInternal((s) => s.openPanel);
  if (!chat) return null;
  const last = lastMessage(chat);

  return (
    <li className="px-2 pt-4">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => openPanel(open ? null : { view: "chat", chatId })}
        className={cn(
          "flex w-full flex-col gap-2 rounded-[20px] border bg-indigo-500/5 px-3.5 py-3 text-start transition-colors outline-none hover:bg-indigo-500/10 focus-visible:ring-2 focus-visible:ring-indigo-500/40",
          open ? "border-indigo-500" : "border-dashed border-indigo-500/45",
        )}
      >
        <span className="flex items-center gap-2">
          <EyeSlash className="size-4 text-indigo-500" />
          <span className="truncate text-[13px] text-indigo-500">
            {t("chat")}
            {open && <> · {chat.title}</>}
          </span>
          <span className="flex-1" />
          <TeamAvatarStack members={chatMembers(chat)} size="md" />
          {chat.unread > 0 && (
            <span
              aria-label={t("unread", { count: chat.unread })}
              className="flex size-[18px] items-center justify-center rounded-full bg-unread text-[11px] font-medium text-white"
            >
              {chat.unread}
            </span>
          )}
        </span>
        <span className="flex items-baseline gap-1.5">
          {last && (
            <>
              <span className="shrink-0 text-xs font-medium text-text-strong">{last.author}:</span>
              <MentionText
                text={last.text}
                className="min-w-0 flex-1 truncate text-xs text-text-strong"
              />
            </>
          )}
          <span className="ms-auto shrink-0 text-[11px] font-medium text-indigo-500">
            {t("messagesOpen", { count: textCount(chat) })}
          </span>
        </span>
      </button>
    </li>
  );
}
