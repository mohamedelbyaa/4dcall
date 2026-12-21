"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { PresenceStatus, Teammate } from "../../lib/types";
import { TeamAvatar } from "../contact-sidebar/team-avatar";

const dot: Record<PresenceStatus, string> = {
  available: "bg-status-available",
  "on-call": "bg-negative-line",
  break: "bg-status-busy",
  offline: "bg-status-offline",
};

/** "Mention a teammate" list (Figma "Mention picker", 672:21465). Keyboard is handled by the input. */
export function MentionPicker({
  id,
  options,
  active,
  onPick,
  onHover,
  className,
}: {
  id: string;
  options: Teammate[];
  active: number;
  onPick: (m: Teammate) => void;
  onHover: (index: number) => void;
  className?: string;
}) {
  const t = useTranslations("Chat.internal");
  return (
    <div
      className={cn(
        "z-20 flex w-[269px] flex-col gap-0.5 rounded-xl border border-line bg-surface p-1.5 shadow-[0_8px_32px_rgba(15,23,41,0.16)]",
        className,
      )}
    >
      <p className="px-2.5 pt-1.5 pb-1 text-[11px] font-medium text-text-muted uppercase">
        {t("mentionTitle")}
      </p>
      {options.length === 0 ? (
        <p className="px-2.5 py-3 text-xs text-text-muted">{t("mentionEmpty")}</p>
      ) : (
        <ul id={id} role="listbox" aria-label={t("mentionTitle")} className="flex flex-col gap-0.5">
          {options.map((m, i) => (
            <li
              key={m.id}
              id={`${id}-${m.id}`}
              role="option"
              aria-selected={i === active}
              // Keep focus in the text box while picking.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onPick(m)}
              onMouseEnter={() => onHover(i)}
              className={cn(
                "flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-[7px]",
                i === active && "bg-surface-muted",
              )}
            >
              <TeamAvatar member={m} size="md" />
              <span className="flex min-w-0 flex-col gap-px">
                <span className="truncate text-[13px] font-medium text-text-strong">{m.name}</span>
                <span className="flex items-center gap-[5px] text-[11px] text-text-muted">
                  <span className={cn("size-[7px] shrink-0 rounded-full", dot[m.status])} />
                  <span className="truncate">
                    {t(`presence.${m.status}`)} · {m.team}
                  </span>
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
