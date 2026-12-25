"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { FormField } from "@/components/shared/form-field";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Link } from "@/i18n/navigation";
import { contactSchema, formValues, type ContactFormValues } from "../lib/contact-form";
import { stages, type ContactInput, type ContactRecord } from "../lib/types";
import { saveContact } from "../services/contacts";
import { DialogActions, DialogButton, DialogError } from "@/components/shared/dialog-parts";
import { SelectField } from "@/components/shared/select-field";

const errorKeys = [
  "nameRequired",
  "tooLong",
  "tooShort",
  "invalid",
  "emailInvalid",
  "phoneOrEmail",
] as const;

/** Add or edit a contact: one dialog, the same fields. `contact: null` = a new one. */
export function ContactFormDialog({
  contact,
  phone,
  onSaved,
  onClose,
}: {
  contact: ContactRecord | null;
  phone?: string;
  onSaved: (contact: ContactRecord) => void;
  onClose: () => void;
}) {
  const t = useTranslations("Contacts.form");
  const fields = useTranslations("Contacts.fields");
  const stageName = useTranslations("Contacts.stages");
  const actions = useTranslations("Contacts.actions");
  const [owner, setOwner] = useState<ContactRecord | null>(null);
  const [failed, setFailed] = useState(false);
  const reachable = Object.keys(contact?.accounts ?? {}).length > 0;
  const { control, register, handleSubmit, formState } = useForm<
    ContactFormValues,
    unknown,
    ContactInput
  >({
    resolver: zodResolver(contactSchema(reachable)),
    defaultValues: { ...formValues(contact), ...(phone && { phone }) },
  });
  const busy = formState.isSubmitting;

  const save = async (input: ContactInput) => {
    setFailed(false);
    setOwner(null);
    try {
      const result = await saveContact(contact?.id ?? null, input);
      if (result.ok) onSaved(result.contact);
      else setOwner(result.owner);
    } catch {
      setFailed(true);
    }
  };

  const error = (key: keyof ContactFormValues) => {
    const code = errorKeys.find((k) => k === formState.errors[key]?.message);
    return code && t(`errors.${code}`);
  };
  const phoneError =
    error("phone") ??
    (owner &&
      t.rich("errors.phoneTaken", {
        name: owner.name,
        link: (chunks) => (
          <Link href={`/contacts/${owner.id}`} className="font-medium underline">
            <bdi>{chunks}</bdi>
          </Link>
        ),
      })) ??
    undefined;

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent
        className="max-w-[560px]"
        closeLabel={actions("close")}
        // A click beside the card must not throw away what was typed. Esc and Cancel close it.
        onInteractOutside={(e) => e.preventDefault()}
      >
        <div className="flex flex-col gap-1">
          <DialogTitle>{t(contact ? "editTitle" : "addTitle")}</DialogTitle>
          <DialogDescription>{t(contact ? "editBody" : "addBody")}</DialogDescription>
        </div>
        <form noValidate onSubmit={handleSubmit(save)} className="flex flex-col gap-5">
          <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <FormField label={fields("name")} error={error("name")} {...register("name")} />
            </div>
            <FormField
              label={fields("phone")}
              hint={t("phoneHint")}
              error={phoneError}
              type="tel"
              ltr
              {...register("phone", { onChange: () => setOwner(null) })}
            />
            <FormField
              label={fields("email")}
              error={error("email")}
              type="email"
              ltr
              {...register("email")}
            />
            <FormField
              label={fields("company")}
              error={error("company")}
              {...register("company")}
            />
            <FormField label={fields("role")} error={error("role")} {...register("role")} />
            <Controller
              control={control}
              name="stage"
              render={({ field }) => (
                <SelectField
                  label={fields("stage")}
                  value={field.value}
                  options={stages.map((s) => ({ value: s, label: stageName(s) }))}
                  onChange={field.onChange}
                />
              )}
            />
            <FormField label={fields("tags")} hint={t("tagsHint")} {...register("tags")} />
            <div className="sm:col-span-2">
              <FormField
                label={fields("address")}
                error={error("address")}
                {...register("address")}
              />
            </div>
          </div>
          {failed && <DialogError>{t("failed")}</DialogError>}
          <DialogActions>
            <DialogButton variant="outline" disabled={busy} onClick={onClose}>
              {actions("cancel")}
            </DialogButton>
            <DialogButton type="submit" disabled={busy}>
              {busy ? t("saving") : t(contact ? "save" : "add")}
            </DialogButton>
          </DialogActions>
        </form>
      </DialogContent>
    </Dialog>
  );
}
