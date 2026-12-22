"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import {
  type AppIcon,
  Buildings2,
  Calendar,
  Call,
  Location,
  ShieldTick,
  Sms,
  User,
  UserAdd,
} from "@/components/icons";
import { formatPhone } from "@/lib/phone";
import type { Contact } from "../../lib/types";
import { DetailRow } from "@/components/shared/detail-row";
import { SidebarSection } from "@/components/shared/sidebar-section";

/** Contact detail rows: company, role, phone, email, address, created, creator, access. */
export function DetailsSection({ contact }: { contact: Contact }) {
  const t = useTranslations("Chat.contact");
  const rows: [AppIcon, string, ReactNode][] = [
    [Buildings2, t("company"), contact.company],
    [User, t("role"), contact.role],
    [Call, t("phone"), contact.phone && <bdi key="p">{formatPhone(contact.phone)}</bdi>],
    [Sms, t("email"), contact.email && <bdi key="e">{contact.email}</bdi>],
    [Location, t("address"), contact.address],
    [Calendar, t("created"), contact.created],
    [UserAdd, t("creator"), contact.creator],
    [ShieldTick, t("access"), contact.access],
  ];
  return (
    <SidebarSection title={t("details")}>
      <dl className="flex flex-col">
        {rows.map(([icon, label, value]) => (
          <DetailRow key={label} icon={icon} label={label} value={value} />
        ))}
      </dl>
    </SidebarSection>
  );
}
