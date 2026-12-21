"use client";

import { useTranslations } from "next-intl";
import { type AppIcon, Calendar, DollarCircle, Text } from "@/components/icons";
import type { Contact } from "../../lib/types";
import { SidebarSection } from "./sidebar-section";

/** Requirement rows: segment, company, date, budget. */
export function RequirementsSection({ contact }: { contact: Contact }) {
  const t = useTranslations("Chat.contact");
  const rows: [AppIcon, string, string][] = [
    [Text, t("segment"), contact.segment],
    [Text, t("company"), contact.company],
    [Calendar, t("createdDate"), contact.requirementDate],
    [DollarCircle, t("budget"), contact.budget],
  ];
  return (
    <SidebarSection title={t("requirements")} addLabel={t("add", { item: t("requirements") })}>
      <dl className="flex flex-col">
        {rows.map(([Icon, label, value], i) => (
          <div key={i} className="grid grid-cols-[16px_136px_1fr] items-center gap-x-2 ps-2 pt-4">
            <Icon className="size-4 text-text-subtle" />
            <dt className="truncate text-[13px] leading-[1.6] text-text-muted">{label}</dt>
            <dd className="truncate text-[13px] leading-[1.6] font-medium text-text-strong">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </SidebarSection>
  );
}
