"use client";

import { useTranslations } from "next-intl";
import type { ComponentProps } from "react";
import { Call, More } from "@/components/icons";
import { useStartCall } from "@/features/voice-telephony";
import { formatPhone } from "@/lib/phone";
import type { Contact } from "../../lib/types";

/** Avatar, name, role, phone and the round Call / More buttons. */
export function ContactHeader({ contact }: { contact: Contact }) {
  const t = useTranslations("Chat");
  const startCall = useStartCall();
  return (
    <div className="flex flex-col items-center px-6 pt-6 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-surface-muted text-lg font-semibold text-avatar-text">
        {contact.initials}
      </span>
      <h2 className="pt-4 text-xl font-semibold">{contact.name}</h2>
      <p className="pt-1 text-sm text-text-strong">
        <bdi>{contact.role}</bdi> ·<br />
        <bdi>{contact.company}</bdi>
      </p>
      <p className="pt-2 font-heading text-base font-semibold text-text-strong">
        <bdi>{formatPhone(contact.phone)}</bdi>
      </p>
      <div className="flex gap-2 pt-5">
        {/* Click-to-call through the softphone (MOD-03 5.3). */}
        <RoundButton
          label={t("contact.call")}
          onClick={() =>
            startCall({ name: contact.name, initials: contact.initials, phone: contact.phone })
          }
        >
          <Call className="size-4" />
        </RoundButton>
        <RoundButton label={t("thread.more")}>
          <More className="size-4" />
        </RoundButton>
      </div>
    </div>
  );
}

function RoundButton({ label, ...props }: ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      {...props}
      className="flex size-[49px] items-center justify-center rounded-full border border-line text-text-strong hover:bg-surface-muted"
    />
  );
}
