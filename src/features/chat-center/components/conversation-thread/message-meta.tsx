"use client";

import { useTranslations } from "next-intl";
import { ChannelIcon } from "@/components/icons/channel-icon";
import type { Channel } from "../../lib/types";

/** "WhatsApp · 10:12" under each message, so mixed-channel threads stay readable. */
export function MessageMeta({ channel, time }: { channel: Channel; time?: string }) {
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
