"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { ContactTicket } from "../../lib/types";
import { SelectCard } from "./select-card";
import { SidebarSection } from "./sidebar-section";

/** The customer's tickets. The ticket of the open conversation starts selected. */
export function TicketsSection({ tickets }: { tickets: ContactTicket[] }) {
  const t = useTranslations("Chat.contact");
  const [selected, setSelected] = useState(() => tickets.findIndex((tk) => tk.current));
  return (
    <SidebarSection
      title={t("tickets")}
      addLabel={t("add", { item: t("tickets") })}
      empty={tickets.length === 0 && t("empty.tickets")}
    >
      <div className="flex flex-col gap-2 pt-2">
        {tickets.map((tk, i) => (
          <SelectCard key={i} selected={selected === i} onSelect={() => setSelected(i)}>
            <p className="flex items-center gap-2">
              <span className="text-[13px] font-semibold text-accent-text">{tk.id}</span>
              <span
                className={cn(
                  "rounded-full px-1.5 text-xs leading-4 font-medium",
                  tk.priority === "high"
                    ? "bg-negative-bg text-negative"
                    : "bg-surface-muted text-text-muted",
                )}
              >
                {t(`priority.${tk.priority}`)}
              </span>
            </p>
            <TitleSplit text={tk.title} />
          </SelectCard>
        ))}
      </div>
    </SidebarSection>
  );
}

/** "Review Ticket Support & Operations": the first two words muted, the rest strong (Figma). */
function TitleSplit({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <p className="truncate text-xs text-text-strong">
      <span className="text-text-muted">{words.slice(0, 2).join(" ")}</span>{" "}
      {words.slice(2).join(" ")}
    </p>
  );
}
