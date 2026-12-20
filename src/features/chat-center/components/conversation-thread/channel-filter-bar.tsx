"use client";

import { useTranslations } from "next-intl";
import { CloseCircle } from "@/components/icons";
import { ChannelIcon } from "@/components/icons/channel-icon";
import type { Channel } from "../../lib/types";

/** "Showing WhatsApp only" + Show all, when a channel is picked in the customer sidebar. */
export function ChannelFilterBar({ channel, onClear }: { channel: Channel; onClear?: () => void }) {
  const t = useTranslations("Chat");
  return (
    <div className="flex items-center gap-2 border-b border-line px-5 py-2.5">
      <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-muted py-1 ps-2 pe-3 text-xs text-text-strong">
        <ChannelIcon view={channel} className="size-4" />
        {t("thread.filtered", { channel: t(`contact.channel.${channel}`) })}
      </span>
      <button
        type="button"
        onClick={onClear}
        className="ms-auto inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-accent-text hover:bg-surface-muted"
      >
        <CloseCircle className="size-4" />
        {t("thread.showAll")}
      </button>
    </div>
  );
}
