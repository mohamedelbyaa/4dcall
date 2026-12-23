"use client";

import { useTranslations } from "next-intl";
import { type AppIcon, Calendar, DollarCircle, Text } from "@/components/icons";
import type { Contact } from "../../lib/types";
import { DetailRow } from "@/components/shared/detail-row";
import { SidebarSection } from "@/components/shared/sidebar-section";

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
        {rows.map(([icon, label, value]) => (
          <DetailRow key={label} icon={icon} label={label} value={value} wide />
        ))}
      </dl>
    </SidebarSection>
  );
}
