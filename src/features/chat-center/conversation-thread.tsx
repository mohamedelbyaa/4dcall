"use client";

import { Add, CallReceived, CloseCircle, MagicStar, More, Paperclip2 } from "@/components/icons";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { formatPhone } from "@/lib/phone";
import { cn } from "@/lib/utils";
import { ChannelIcon } from "@/components/icons/channel-icon";
import { filterMessages } from "@/features/conversations/types";
import type { Channel, Conversation, Message } from "./types";

export function ConversationThread({
  conversation,
  channelFilter = null,
  onClearFilter,
}: {
  conversation: Conversation;
  /** Show only this channel's messages (picked in the customer panel). */
  channelFilter?: Channel | null;
  onClearFilter?: () => void;
}) {
  const t = useTranslations("Chat");
  const c = conversation;
  const messages = filterMessages(c.messages, channelFilter);
  const channel = c.channels.includes("whatsapp") ? "whatsapp" : c.channels[0];
  const listRef = useRef<HTMLOListElement>(null);

  // Open each conversation (and each channel view) at its newest message;
  // the composer stays pinned below.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [c.id, channelFilter]);

  return (
    <section
      aria-label={c.name}
      className="flex min-h-0 flex-col overflow-hidden rounded-[32px] bg-surface"
    >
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

      {channelFilter && (
        <div className="flex items-center gap-2 border-b border-line px-5 py-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-muted py-1 ps-2 pe-3 text-xs text-text-strong">
            <ChannelIcon view={channelFilter} className="size-4" />
            {t("thread.filtered", { channel: t(`contact.channel.${channelFilter}`) })}
          </span>
          <button
            type="button"
            onClick={onClearFilter}
            className="ms-auto inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-accent-text hover:bg-surface-muted"
          >
            <CloseCircle className="size-4" />
            {t("thread.showAll")}
          </button>
        </div>
      )}

      <ol ref={listRef} className="flex min-h-0 flex-1 flex-col overflow-y-auto p-5">
        {messages.length === 0 && channelFilter ? (
          <li className="m-auto text-sm text-text-muted">
            {t("thread.emptyChannel", { channel: t(`contact.channel.${channelFilter}`) })}
          </li>
        ) : (
          messages.map((m, i) => <MessageItem key={m.id} message={m} first={i === 0} />)
        )}
      </ol>

      <div className="px-2.5 pb-2.5">
        <form
          onSubmit={(e) => e.preventDefault()}
          className="flex flex-col gap-2 rounded-[28px] border border-line bg-surface p-4"
        >
          <label className="sr-only" htmlFor="reply">
            {t("composer.placeholder")}
          </label>
          <input
            id="reply"
            placeholder={t("composer.placeholder")}
            className="h-10 rounded-lg bg-transparent px-3 text-sm text-text-strong outline-none placeholder:text-text-muted"
          />
          <div className="flex items-center justify-between border-t border-line pt-3">
            <div className="flex gap-1">
              <button
                type="button"
                aria-label={t("composer.add")}
                className="inline-flex size-9 items-center justify-center rounded-lg text-text-muted hover:bg-surface-muted"
              >
                <Add className="size-4" />
              </button>
              <button
                type="button"
                aria-label={t("composer.attach")}
                className="inline-flex size-9 items-center justify-center rounded-lg text-text-muted hover:bg-surface-muted"
              >
                <Paperclip2 className="size-4" />
              </button>
            </div>
            <Button type="submit" className="h-10 rounded-lg px-4 text-sm font-semibold">
              {t("composer.send")}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}

function MessageItem({ message: m, first }: { message: Message; first?: boolean }) {
  const t = useTranslations("Chat");

  if (m.kind === "day") {
    return (
      <li className={cn("flex justify-center", !first && "pt-6")}>
        <span className="rounded-full bg-surface px-3 py-1 text-[11px] font-medium text-text-muted shadow-[0_1px_3px_rgb(0_0_0/0.08)] dark:bg-surface-muted">
          {m.labelKey ? t(`thread.${m.labelKey}`) : m.label}
        </span>
      </li>
    );
  }

  if (m.kind === "call") {
    return (
      <li className="flex justify-end pt-4">
        <div className="w-full max-w-[448px] rounded-xl bg-surface-muted p-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label={t("call.play")}
              className="flex size-9 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-text-strong"
            >
              <CallReceived className="size-4" />
            </button>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-text-strong">
                {t("call.recording")} · <bdi>{m.duration}</bdi>
              </p>
              <div
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface"
                role="progressbar"
                aria-valuenow={Math.round(m.progress * 100)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full rounded-full bg-brand"
                  style={{ width: `${m.progress * 100}%` }}
                />
              </div>
            </div>
            <span className="text-[11px] text-text-muted">1×</span>
          </div>
          <div className="mt-4 rounded-lg bg-surface p-3">
            <p className="flex items-center gap-2 text-xs font-semibold text-text-strong">
              <MagicStar className="size-3.5 text-ai" />
              {t("call.summary")}
            </p>
            <p className="pt-2 text-xs text-text-muted">{m.summary}</p>
          </div>
          <div className="flex justify-end pt-2">
            <MessageMeta channel="call" time={m.time} />
          </div>
        </div>
      </li>
    );
  }

  const out = m.kind === "out";
  return (
    <li className={cn("flex items-start gap-2.5 pt-4", out && "justify-end")}>
      {m.channel && !out && (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-text-strong">
          <ChannelIcon view={m.channel} className="size-[18px]" />
        </span>
      )}
      <div className={cn("flex max-w-[448px] flex-col gap-1", out && "items-end")}>
        <p
          className={cn(
            "p-4 text-sm",
            out
              ? "rounded-2xl rounded-se-sm bg-brand text-white"
              : "rounded-2xl rounded-ss-sm border border-line bg-surface text-text-strong",
          )}
        >
          {m.text}
        </p>
        <MessageMeta channel={m.channel} time={m.time} />
      </div>
    </li>
  );
}

/** "WhatsApp · 10:12" under each message, so mixed-channel threads stay readable. */
function MessageMeta({ channel, time }: { channel: Channel; time?: string }) {
  const t = useTranslations("Chat");
  return (
    <span className="inline-flex items-center gap-1 px-1 text-[11px] text-text-muted">
      <ChannelIcon view={channel} className="size-3" />
      {t(`contact.channel.${channel}`)}
      {time && (
        <>
          {" · "}
          <bdi>{time}</bdi>
        </>
      )}
    </span>
  );
}
