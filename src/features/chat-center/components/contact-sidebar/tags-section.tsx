"use client";

import { useTranslations } from "next-intl";
import { SidebarSection } from "./sidebar-section";

export function TagsSection({ tags }: { tags: string[] }) {
  const t = useTranslations("Chat.contact");
  return (
    <SidebarSection title={t("tags")} addLabel={t("add", { item: t("tags") })}>
      <div className="flex flex-wrap gap-2 pt-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full bg-surface-muted px-2.5 py-1 text-[13px] text-avatar-text"
          >
            {tag}
          </span>
        ))}
      </div>
    </SidebarSection>
  );
}
