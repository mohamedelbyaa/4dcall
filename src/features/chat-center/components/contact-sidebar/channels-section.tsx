"use client";

import { useTranslations } from "next-intl";
import { Add } from "@/components/icons";
import { ChannelIcon } from "@/components/icons/channel-icon";
import { formatPhone } from "@/lib/phone";
import { cn } from "@/lib/utils";
import type { Channel, Contact } from "../../lib/types";
import { SidebarSection } from "@/components/shared/sidebar-section";

const channels: Channel[] = ["call", "whatsapp", "instagram", "messenger"];

/**
 * The customer's channels. A connected channel is clickable when onSelect is set
 * (filters the thread); a missing one shows "Add Connection".
 */
export function ChannelsSection({
  contact,
  selected = null,
  onSelect,
  onAddConnection,
}: {
  contact: Contact;
  selected?: Channel | null;
  onSelect?: (channel: Channel) => void;
  onAddConnection?: (channel: Channel) => void;
}) {
  const t = useTranslations("Chat.contact");
  return (
    <SidebarSection title={t("channels")} addLabel={t("add", { item: t("channels") })}>
      <ul className="flex flex-col gap-1 ps-2 pt-2">
        {channels.map((ch) => {
          const handle = contact.handles[ch];
          const online = Boolean(handle) && contact.onlineChannels.includes(ch);
          const label = (
            <>
              <span className="relative flex size-9 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-text-strong">
                <ChannelIcon view={ch} className="size-[18px]" />
                <span
                  className={cn(
                    "absolute end-0 -top-0.5 size-2 rounded-full ring-2 ring-surface",
                    online ? "bg-online" : "bg-line-strong",
                  )}
                />
              </span>
              <span className="w-[78px] shrink-0 text-[13px] leading-[1.6] text-text-muted">
                {t(`channel.${ch}`)}
              </span>
            </>
          );
          if (!handle) {
            return (
              // Same box as a connected row (1px border + p-1 ps-2) so rows line up.
              <li key={ch} className="flex items-center gap-3 border border-transparent p-1 ps-2">
                {label}
                <button
                  type="button"
                  title={t("addConnection")}
                  disabled={!onAddConnection}
                  onClick={() => onAddConnection?.(ch)}
                  className="inline-flex h-7 min-w-0 items-center gap-1 rounded-full border border-line px-2 text-[13px] whitespace-nowrap text-text-muted transition-colors outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50"
                >
                  <Add className="size-4 shrink-0" />
                  <span className="truncate">{t("addConnection")}</span>{" "}
                  <span className="sr-only">{t(`channel.${ch}`)}</span>
                </button>
              </li>
            );
          }
          const value = (
            <bdi className="min-w-0 truncate text-[13px] leading-[1.6] font-medium text-text-strong">
              {ch === "call" || ch === "whatsapp" ? formatPhone(handle) : handle}
            </bdi>
          );
          if (!onSelect) {
            return (
              <li key={ch} className="flex items-center gap-3 px-2">
                {label}
                {value}
              </li>
            );
          }
          const isSelected = selected === ch;
          return (
            <li key={ch}>
              {/* Same states as the sidebar cards: hover = fill, selected = fill + border. */}
              <button
                type="button"
                aria-pressed={isSelected}
                aria-label={t("filterChannel", { channel: t(`channel.${ch}`) })}
                onClick={() => onSelect(ch)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl border p-1 ps-2 text-start transition-[background-color] outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  isSelected
                    ? "border-line bg-surface-muted"
                    : "border-transparent hover:bg-surface-muted",
                )}
              >
                {label}
                {value}
              </button>
            </li>
          );
        })}
      </ul>
    </SidebarSection>
  );
}
