"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Call, More } from "@/components/icons";
import { formatPhone } from "@/lib/phone";
import type { Contact } from "../../lib/types";

/** Avatar, name, role, phone and the round Call / More buttons. */
export function ContactHeader({ contact }: { contact: Contact }) {
  const t = useTranslations("Chat");
  return (
    <div className="flex flex-col items-center px-6 pt-6 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-surface-muted text-lg font-semibold text-avatar-text">
        {contact.initials}
      </span>
      <h2 className="pt-4 text-xl font-semibold">{contact.name}</h2>
      <p className="pt-1 text-sm text-text-strong">
        {contact.role} ·<br />
        {contact.company}
      </p>
      <p className="pt-2 font-heading text-base font-semibold text-text-strong">
        <bdi>{formatPhone(contact.phone)}</bdi>
      </p>
      <div className="flex gap-2 pt-5">
        <RoundButton label={t("contact.call")}>
          <Call className="size-4" />
        </RoundButton>
        <RoundButton label={t("thread.more")}>
          <More className="size-4" />
        </RoundButton>
      </div>
    </div>
  );
}

function RoundButton({ label, children }: { label: string; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      className="flex size-[49px] items-center justify-center rounded-full border border-line text-text-strong hover:bg-surface-muted"
    >
      {children}
    </button>
  );
}
