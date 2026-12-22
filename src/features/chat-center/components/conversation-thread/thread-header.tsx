"use client";

import { useTranslations } from "next-intl";
import { MessageText, More } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { formatPhone } from "@/lib/phone";
import { useConversationChats, useInternal } from "../../lib/internal-store";
import type { Conversation } from "../../lib/types";

/** Customer name, channel, phone and ticket, plus Assign / Create ticket. */
export function ThreadHeader({ conversation: c }: { conversation: Conversation }) {
  const t = useTranslations("Chat");
  const channel = c.channels.includes("whatsapp") ? "whatsapp" : c.channels[0];
  const unread = useConversationChats(c.id).reduce((n, chat) => n + chat.unread, 0);
  const listOpen = useInternal((s) => s.panel?.view === "list");
  const openPanel = useInternal((s) => s.openPanel);
  return (
    <header className="flex items-center gap-3 border-b border-line p-4">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-muted text-xs font-semibold text-avatar-text">
        {c.initials}
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="truncate font-sans text-base font-semibold">{c.name}</h2>
        <p className="flex items-center gap-1.5 truncate text-[11px] text-text-muted">
          <span className="size-1.5 shrink-0 rounded-full bg-online" />
          <span className="truncate">
            {t(`badge.${channel}`)} · <bdi>{formatPhone(c.phone)}</bdi>
            {c.ticket && <> · {t("thread.ticketOpen", { id: c.ticket.id })}</>}
          </span>
        </p>
      </div>
      <div className="flex items-center gap-1.5">
        {/* Internal chats about this customer (Flow 05, IC4). */}
        <Button
          variant="outline"
          aria-pressed={listOpen}
          onClick={() => openPanel(listOpen ? null : { view: "list" })}
          className="h-[33px] gap-1.5 rounded-lg border-line bg-surface px-2.5 text-xs font-medium text-text-strong"
        >
          <MessageText className="size-4" />
          {t("internal.button")}
          {unread > 0 && (
            <span
              aria-label={t("internal.unread", { count: unread })}
              className="flex size-[18px] items-center justify-center rounded-full bg-unread text-[11px] font-medium text-white"
            >
              {unread}
            </span>
          )}
        </Button>
        <Button
          variant="outline"
          className="h-[33px] rounded-xl border-line-strong bg-surface px-3 text-[13px] font-normal dark:border-line-strong dark:bg-[#2a2d37]"
        >
          {t("thread.assign")}
        </Button>
        <Button className="h-[33px] rounded-xl px-3 text-[13px] font-normal">
          {t("thread.createTicket")}
        </Button>
      </div>
      <button
        type="button"
        aria-label={t("thread.more")}
        className="inline-flex size-9 items-center justify-center rounded-lg text-text-muted hover:bg-surface-muted"
      >
        <More className="size-4" />
      </button>
    </header>
  );
}
