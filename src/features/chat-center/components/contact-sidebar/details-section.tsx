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
import { SidebarSection } from "./sidebar-section";

/** Contact detail rows: company, role, phone, email, address, created, creator, access. */
export function DetailsSection({ contact }: { contact: Contact }) {
  const t = useTranslations("Chat.contact");
  const rows: [AppIcon, string, ReactNode][] = [
    [Buildings2, t("company"), contact.company],
    [User, t("role"), contact.role],
    [Call, t("phone"), <bdi key="p">{formatPhone(contact.phone)}</bdi>],
    [Sms, t("email"), <bdi key="e">{contact.email}</bdi>],
    [Location, t("address"), contact.address],
    [Calendar, t("created"), contact.created],
    [UserAdd, t("creator"), contact.creator],
    [ShieldTick, t("access"), contact.access],
  ];
  return (
    <SidebarSection title={t("details")}>
      <dl className="flex flex-col">
        {rows.map(([Icon, label, value]) => (
          <div
            key={label}
            className="grid grid-cols-[16px_72px_1fr] items-center gap-x-3 ps-2.5 pt-4"
          >
            <Icon className="size-4 text-text-muted" />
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
