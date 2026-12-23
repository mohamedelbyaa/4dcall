"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { ContactNote } from "../../lib/types";
import { SelectCard } from "./select-card";
import { SidebarSection } from "@/components/shared/sidebar-section";
import { TeamAvatar } from "./team-avatar";

/** Notes on the customer. Pinned notes keep their amber look in every state. */
export function NotesSection({ notes }: { notes: ContactNote[] }) {
  const t = useTranslations("Chat.contact");
  const [selected, setSelected] = useState(-1);
  return (
    <SidebarSection
      title={t("notes")}
      addLabel={t("add", { item: t("notes") })}
      empty={notes.length === 0 && t("empty.notes")}
    >
      <div className="flex flex-col gap-2 pt-3">
        {notes.map((n, i) => (
          <SelectCard
            key={i}
            selected={selected === i}
            onSelect={() => setSelected(i)}
            className={cn(
              "p-3",
              n.pinned &&
                "border-amber-200 bg-amber-50 hover:bg-amber-50 dark:border-amber-900/60 dark:bg-amber-950/30 dark:hover:bg-amber-950/30",
              n.pinned && selected === i && "border-amber-300 dark:border-amber-700",
            )}
          >
            <p className="truncate text-[13px] leading-[1.6] font-medium text-text-strong">
              {n.text}
            </p>
            <div className="flex items-center gap-1.5">
              <TeamAvatar member={n.author} size="sm" />
              <span className="min-w-0 flex-1 truncate text-xs text-text-muted">
                {n.author.name}
              </span>
              <span className="shrink-0 text-xs text-text-muted">
                {n.ago}, {n.date}
              </span>
            </div>
          </SelectCard>
        ))}
      </div>
    </SidebarSection>
  );
}
