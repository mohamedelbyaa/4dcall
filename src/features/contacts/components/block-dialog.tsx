"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { FormField } from "@/components/shared/form-field";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { parsePhone } from "@/lib/phone";
import {
  blockReasons,
  type BlockReason,
  type BlockRecord,
  type ContactRecord,
  type OnCall,
} from "../lib/types";
import { blockNumber } from "../services/contacts";
import { DialogActions, DialogButton, DialogError } from "@/components/shared/dialog-parts";
import { RadioField } from "@/components/shared/radio-field";
import { SelectField } from "@/components/shared/select-field";

const durations = ["forever", "7", "30"] as const;

/** Block a typed number (Figma 725:10865), or a contact when it is opened from one. */
export function BlockDialog({
  contact,
  onBlocked,
  onClose,
}: {
  contact: ContactRecord | null;
  onBlocked: (block: BlockRecord) => void;
  onClose: () => void;
}) {
  const t = useTranslations("Contacts.block");
  const reasonName = useTranslations("Contacts.reasons");
  const phoneText = useTranslations("Contacts.form");
  const actions = useTranslations("Contacts.actions");
  const [phone, setPhone] = useState("");
  const [reason, setReason] = useState<BlockReason>("spam");
  const [onCall, setOnCall] = useState<OnCall>("reject");
  const [duration, setDuration] = useState<(typeof durations)[number]>("forever");
  const [phoneError, setPhoneError] = useState<string>();
  const [state, setState] = useState<"idle" | "busy" | "failed" | "taken">("idle");
  const busy = state === "busy";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    let number = contact?.phone ?? null;
    if (!contact) {
      if (!phone.trim()) return setPhoneError(t("required"));
      const parsed = parsePhone(phone);
      if (!("e164" in parsed)) return setPhoneError(phoneText(`errors.${parsed.problem}`));
      number = parsed.e164;
    }
    setState("busy");
    try {
      const result = await blockNumber({
        contactId: contact?.id ?? null,
        phone: number,
        reason,
        onCall,
        days: duration === "forever" ? null : Number(duration),
      });
      if (result.ok) return onBlocked(result.block);
      setState("taken");
    } catch {
      setState("failed");
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent className="max-w-[560px]" closeLabel={actions("close")}>
        <div className="flex flex-col gap-1 pe-8">
          <DialogTitle>
            {contact
              ? t.rich("contactTitle", {
                  name: contact.name,
                  bdi: (chunks) => <bdi>{chunks}</bdi>,
                })
              : t("title")}
          </DialogTitle>
          <DialogDescription>{t("body")}</DialogDescription>
        </div>
        <form noValidate onSubmit={submit} className="flex flex-col gap-5">
          {!contact && (
            <FormField
              label={t("phone")}
              hint={phoneText("phoneHint")}
              error={phoneError ?? (state === "taken" ? t("taken") : undefined)}
              type="tel"
              ltr
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                setPhoneError(undefined);
                setState("idle");
              }}
            />
          )}
          <SelectField
            label={t("reason")}
            value={reason}
            options={blockReasons.map((r) => ({ value: r, label: reasonName(r) }))}
            onChange={setReason}
          />
          <RadioField
            label={t("onCall")}
            value={onCall}
            options={[
              { value: "reject", label: t("reject") },
              { value: "message", label: t("message") },
            ]}
            onChange={setOnCall}
          />
          <SelectField
            label={t("duration")}
            value={duration}
            options={durations.map((d) => ({
              value: d,
              label: d === "forever" ? t("forever") : t("days", { count: Number(d) }),
            }))}
            onChange={setDuration}
          />
          {(state === "failed" || (contact && state === "taken")) && (
            <DialogError>{t(state)}</DialogError>
          )}
          <DialogActions>
            <DialogButton variant="outline" disabled={busy} onClick={onClose}>
              {actions("cancel")}
            </DialogButton>
            <DialogButton type="submit" variant="destructive" disabled={busy}>
              {busy ? t("submitting") : t(contact ? "submitContact" : "submit")}
            </DialogButton>
          </DialogActions>
        </form>
      </DialogContent>
    </Dialog>
  );
}
