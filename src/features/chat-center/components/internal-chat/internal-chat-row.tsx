"use client";

import { useTranslations } from "next-intl";
import { TickCircle } from "@/components/icons";
import { cn } from "@/lib/utils";
import type { InternalChat } from "../../lib/types";
import { SelectCard } from "../contact-sidebar/select-card";
import { TeamAvatarStack } from "../contact-sidebar/team-avatar";
import { chatMembers, lastMessage } from "./lib";

/** One internal chat: title, members, unread, last message (Figma "internal chat cart", 2408:78416). */
export function InternalChatRow({
  chat: c,
  selected,
  filled,
  onSelect,
}: {
  chat: InternalChat;
  selected?: boolean;
  /** List panel look: muted fill + border on every row. */
  filled?: boolean;
  onSelect: () => void;
}) {
  const t = useTranslations("Chat.contact");
  const last = lastMessage(c);
  return (
    <SelectCard
      selected={selected}
      onSelect={onSelect}
      className={cn(filled && "rounded-[10px] border-line bg-surface-muted")}
    >
      <div className="flex items-center gap-2">
        <p className="min-w-0 flex-1 truncate text-[13px] leading-[1.6] font-medium text-text-strong">
          {c.title}
        </p>
        <TeamAvatarStack members={chatMembers(c)} size={c.unread > 0 ? "md" : "sm"} />
        {c.unread > 0 && (
          <span
            aria-label={t("unread", { count: c.unread })}
            className="flex size-[18px] items-center justify-center rounded-full bg-unread text-[11px] font-medium text-white"
          >
            {c.unread}
          </span>
        )}
      </div>
      <div className="flex items-baseline gap-1.5">
        <p className="min-w-0 flex-1 truncate text-xs text-accent-text">
          {last ? `${last.author}: ${last.text}` : ""}
        </p>
        <span className="shrink-0 text-[11px] text-text-muted">{c.time ?? last?.time}</span>
      </div>
      {c.resolved && (
        <p className="flex items-center gap-1 text-[11px] font-medium text-avatar-text">
          <TickCircle className="size-3" />
          {t("resolved")}
        </p>
      )}
    </SelectCard>
  );
}
