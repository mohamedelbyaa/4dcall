"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { TickCircle } from "@/components/icons";
import type { InternalChat } from "../../lib/types";
import { SelectCard } from "./select-card";
import { SidebarSection } from "./sidebar-section";
import { TeamAvatarStack } from "./team-avatar";

/** Team chats about this customer (Figma "internal chat cart", 2408:78416). */
export function InternalChatSection({ chats }: { chats: InternalChat[] }) {
  const t = useTranslations("Chat.contact");
  const [selected, setSelected] = useState(-1);
  return (
    <SidebarSection title={t("internalChat")} addLabel={t("add", { item: t("internalChat") })}>
      <div className="flex flex-col gap-2 pt-2">
        {chats.map((c, i) => (
          <SelectCard key={i} selected={selected === i} onSelect={() => setSelected(i)}>
            <div className="flex items-center gap-2">
              <p className="min-w-0 flex-1 truncate text-sm text-text-strong">{c.title}</p>
              <TeamAvatarStack members={c.members} size={c.unread > 0 ? "md" : "sm"} />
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
                {c.lastAuthor}: {c.lastText}
              </p>
              <span className="shrink-0 text-[11px] text-text-muted">{c.time}</span>
            </div>
            {c.resolved && (
              <p className="flex items-center gap-1 text-[11px] font-medium text-avatar-text">
                <TickCircle className="size-3" />
                {t("resolved")}
              </p>
            )}
          </SelectCard>
        ))}
      </div>
    </SidebarSection>
  );
}
