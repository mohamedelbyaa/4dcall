"use client";

import { useTranslations } from "next-intl";
import { Stickynote } from "@/components/icons";
import { cn } from "@/lib/utils";
import { currentUserId, teammateById } from "../../data/mock-data";
import type { InternalChatMessage } from "../../lib/types";
import { TeamAvatar } from "../contact-sidebar/team-avatar";
import { MentionText } from "../internal-notes";

/** One line of an internal chat: own (indigo, end), teammate (card, start) or a system line. */
export function ChatMessage({
  message: m,
  pinned,
  onPin,
}: {
  message: InternalChatMessage;
  pinned?: boolean;
  onPin?: () => void;
}) {
  const t = useTranslations("Chat.internal");
  if (m.kind === "system") {
    const member = teammateById(m.memberId);
    return (
      <li className="flex justify-center">
        <span className="rounded-full bg-line px-2.5 py-1 text-[11px] font-medium text-accent-text">
          {t(member?.role ? "memberAddedWithRole" : "memberAdded", {
            actor: teammateById(m.actorId)?.name.split(" ")[0] ?? "",
            member: member?.name ?? "",
            role: member?.role ?? "",
          })}
        </span>
      </li>
    );
  }
  const own = m.authorId === currentUserId;
  const author = teammateById(m.authorId);
  return (
    <li className={cn("group flex items-start gap-2", own && "flex-row-reverse")}>
      {!own && author && <TeamAvatar member={author} size="xs" />}
      <div className={cn("flex max-w-[246px] min-w-0 flex-col gap-1", own && "items-end")}>
        <div
          className={cn(
            "flex flex-col gap-1 rounded-2xl px-3 py-[9px] text-xs",
            own ? "bg-indigo-500 text-white" : "border border-line bg-surface text-text-strong",
          )}
        >
          {!own && <span className="text-[11px] font-medium">{author?.name}</span>}
          {m.quote && (
            <span className="flex flex-col gap-0.5 rounded-md bg-white/15 px-2 py-1.5 text-[11px]">
              <span className="font-medium text-indigo-100">{m.quote.label}</span>
              <span>{m.quote.text}</span>
            </span>
          )}
          <MentionText
            text={m.text}
            tone={own ? "onBrand" : "default"}
            className="leading-[1.35]"
          />
        </div>
        <span className="flex items-center gap-2 px-2 text-[11px] text-text-muted">
          <bdi>{m.time}</bdi>
          {onPin && (
            <button
              type="button"
              onClick={onPin}
              disabled={pinned}
              className={cn(
                "inline-flex items-center gap-1 rounded font-medium text-warning hover:underline disabled:no-underline dark:text-amber-400",
                !pinned && "opacity-0 group-focus-within:opacity-100 group-hover:opacity-100",
              )}
            >
              <Stickynote className="size-3" />
              {pinned ? t("pinned") : t("pinAsNote")}
            </button>
          )}
        </span>
      </div>
    </li>
  );
}
