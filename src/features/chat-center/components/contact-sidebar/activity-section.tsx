"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { ContactActivity } from "../../lib/types";
import { SidebarSection } from "@/components/shared/sidebar-section";

export function ActivitySection({ activity }: { activity: ContactActivity[] }) {
  const t = useTranslations("Chat.contact");
  return (
    <SidebarSection title={t("activity")} empty={activity.length === 0 && t("empty.activity")}>
      <ul className="pt-1">
        {activity.map((a, i) => (
          <li key={i} className="flex gap-3 pt-3">
            <span
              className={cn(
                "mt-1.5 size-2 shrink-0 rounded-full",
                a.tone === "ai" ? "bg-ai" : "bg-brand",
              )}
            />
            <span>
              <span className="block text-[13px] leading-[1.6] font-medium text-text-strong">
                {a.text}
              </span>
              <span className="block pt-1 text-xs text-text-muted">{a.meta}</span>
            </span>
          </li>
        ))}
      </ul>
    </SidebarSection>
  );
}
