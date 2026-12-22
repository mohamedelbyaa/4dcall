"use client";

import { useTranslations } from "next-intl";
import type { ComponentProps, ReactNode } from "react";
import { Call, More } from "@/components/icons";
import { InitialsAvatar } from "@/components/ui/initials-avatar";
import { useStartCall } from "@/features/voice-telephony";
import { formatPhone } from "@/lib/phone";
import type { Contact } from "../../lib/types";

/** Avatar, name, role, phone and the round Call / More buttons. */
export function ContactHeader({
  contact,
  actions,
}: {
  contact: Contact;
  /** Shown after Call, instead of the More button. */
  actions?: ReactNode;
}) {
  const t = useTranslations("Chat");
  const startCall = useStartCall();
  return (
    <div className="flex flex-col items-center px-6 pt-6 text-center">
      <InitialsAvatar initials={contact.initials} size="lg" />
      <h2 className="pt-4 text-xl font-semibold">{contact.name}</h2>
      <p className="pt-1 text-sm text-text-strong">
        <bdi>{contact.role}</bdi>
        {contact.role && contact.company && (
          <>
            {" "}
            ·<br />
          </>
        )}
        <bdi>{contact.company}</bdi>
      </p>
      <p className="pt-2 font-heading text-base font-semibold text-text-strong">
        <bdi>{formatPhone(contact.phone)}</bdi>
      </p>
      <div className="flex gap-2 pt-5">
        {/* Click-to-call through the softphone (MOD-03 5.3). */}
        <RoundButton
          label={t("contact.call")}
          disabled={!contact.phone}
          onClick={() =>
            startCall({ name: contact.name, initials: contact.initials, phone: contact.phone })
          }
        >
          <Call className="size-4" />
        </RoundButton>
        {actions ?? (
          <RoundButton label={t("thread.more")}>
            <More className="size-4" />
          </RoundButton>
        )}
      </div>
    </div>
  );
}

/** Round outlined button of the customer header. */
export function RoundButton({ label, ...props }: ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      {...props}
      className="flex size-[49px] items-center justify-center rounded-full border border-line text-text-strong hover:bg-surface-muted disabled:pointer-events-none disabled:opacity-50"
    />
  );
}
