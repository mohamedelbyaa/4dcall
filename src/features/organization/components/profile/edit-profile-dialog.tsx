"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ActionToast } from "@/components/shared/action-toast";
import { DialogActions, DialogButton, DialogError } from "@/components/shared/dialog-parts";
import { FormField, TextareaField } from "@/components/shared/form-field";
import { SelectField } from "@/components/shared/select-field";
import { SoonButton } from "@/components/shared/soon-button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { InitialsAvatar } from "@/components/ui/initials-avatar";
import { initialsOf } from "@/lib/initials";
import { isEmail } from "../../lib/people";
import {
  companySizes,
  countries,
  currencies,
  dateFormats,
  industries,
  languages,
  timeZones,
  workWeeks,
  type OrgProfile,
} from "../../lib/types";
import { saveProfile } from "../../services/organization";
import { useProfileValues } from "./use-profile-values";

const DOMAIN = /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/\S*)?$/i;
const group = "border-b border-line pb-2 text-body-xxs font-semibold text-text-strong";

/** 18.1 edit panel (Figma 628:60533). */
export function EditProfileDialog({
  profile,
  onClose,
}: {
  profile: OrgProfile;
  onClose: () => void;
}) {
  const t = useTranslations("Organization.profile");
  const common = useTranslations("Common");
  const values = useProfileValues();
  const [draft, setDraft] = useState(profile);
  const [state, setState] = useState<"idle" | "invalid" | "busy" | "failed">("idle");
  const busy = state === "busy";
  const set = (patch: Partial<OrgProfile>) => {
    setDraft((d) => ({ ...d, ...patch }));
    if (state === "failed") setState("idle");
  };

  const checks = {
    name: draft.name.trim() ? undefined : t("edit.required"),
    publicName: draft.publicName.trim() ? undefined : t("edit.required"),
    website:
      !draft.website.trim() || DOMAIN.test(draft.website.trim()) ? undefined : t("edit.badWebsite"),
    supportEmail: isEmail(draft.supportEmail) ? undefined : t("edit.badEmail"),
  };
  const errors = state === "invalid" ? checks : ({} as Partial<typeof checks>);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (Object.values(checks).some(Boolean)) return setState("invalid");
    setState("busy");
    try {
      await saveProfile({
        ...draft,
        name: draft.name.trim(),
        publicName: draft.publicName.trim(),
        description: draft.description.trim(),
        website: draft.website.trim(),
        supportEmail: draft.supportEmail.trim(),
      });
      onClose();
      toast.custom(() => <ActionToast title={t("edit.done")} />);
    } catch {
      setState("failed");
    }
  };

  const text = (key: "name" | "publicName" | "website" | "supportEmail") => ({
    value: draft[key],
    error: errors[key],
    onChange: (e: { target: { value: string } }) => set({ [key]: e.target.value }),
  });
  function options<T extends string>(list: readonly T[], label: (v: T) => string) {
    return list.map((v) => ({ value: v, label: label(v) }));
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent
        className="max-w-[722px]"
        closeLabel={common("close")}
        // A click beside the card must not throw away what was typed.
        onInteractOutside={(e) => e.preventDefault()}
      >
        <div className="flex flex-col gap-1 pe-8">
          <DialogTitle>{t("edit.open")}</DialogTitle>
          <DialogDescription>
            {t("company.subtitle", { name: profile.publicName })}
          </DialogDescription>
        </div>
        <form noValidate onSubmit={submit} className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-4">
            <InitialsAvatar
              initials={initialsOf(draft.name)}
              size="lg"
              className="rounded-2xl text-accent-text"
            />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <p className="text-body-xxs font-medium">{t("edit.logo")}</p>
              <p className="text-micro text-text-muted">{t("edit.logoHint")}</p>
            </div>
            <SoonButton
              type="button"
              variant="outline"
              size="sm"
              className="rounded-lg"
              soonLabel={common("soon")}
            >
              {t("edit.upload")}
            </SoonButton>
          </div>
          <h3 className={group}>{t("edit.company")}</h3>
          <FormField label={t("fields.name")} maxLength={80} {...text("name")} />
          <FormField
            label={t("fields.publicName")}
            hint={t("edit.publicNameHint")}
            maxLength={40}
            {...text("publicName")}
          />
          <TextareaField
            label={t("fields.description")}
            value={draft.description}
            maxLength={300}
            placeholder={t("edit.descriptionPlaceholder")}
            onChange={(e) => set({ description: e.target.value })}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label={t("fields.industry")}
              value={draft.industry}
              options={options(industries, values.industry)}
              onChange={(industry) => set({ industry })}
            />
            <SelectField
              label={t("fields.size")}
              value={draft.size}
              options={options(companySizes, values.size)}
              onChange={(size) => set({ size })}
            />
            <FormField ltr label={t("fields.website")} inputMode="url" {...text("website")} />
            <FormField
              ltr
              label={t("fields.supportEmail")}
              hint={t("edit.supportEmailHint")}
              type="email"
              {...text("supportEmail")}
            />
          </div>
          <h3 className={group}>{t("edit.region")}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label={t("fields.country")}
              value={draft.country}
              options={options(countries, values.country)}
              onChange={(country) => set({ country })}
            />
            <div className="flex flex-col gap-1.5">
              <SelectField
                label={t("fields.timeZone")}
                value={draft.timeZone}
                options={options(timeZones, values.timeZone)}
                onChange={(timeZone) => set({ timeZone })}
              />
              <p className="text-micro text-text-muted">{t("edit.timeZoneHint")}</p>
            </div>
            <SelectField
              label={t("fields.workWeek")}
              value={draft.workWeek}
              options={options(workWeeks, values.workWeek)}
              onChange={(workWeek) => set({ workWeek })}
            />
            <SelectField
              label={t("fields.currency")}
              value={draft.currency}
              options={options(currencies, values.currency)}
              onChange={(currency) => set({ currency })}
            />
            <div className="flex flex-col gap-1.5">
              <SelectField
                label={t("fields.language")}
                value={draft.language}
                options={options(languages, values.language)}
                onChange={(language) => set({ language })}
              />
              <p className="text-micro text-text-muted">{t("edit.languageHint")}</p>
            </div>
            <SelectField
              label={t("fields.dateFormat")}
              value={draft.dateFormat}
              options={options(dateFormats, values.dateFormat)}
              onChange={(dateFormat) => set({ dateFormat })}
            />
          </div>
          {state === "failed" && <DialogError>{common("failed")}</DialogError>}
          <DialogActions>
            <DialogButton variant="outline" disabled={busy} onClick={onClose}>
              {t("edit.discard")}
            </DialogButton>
            <DialogButton type="submit" disabled={busy}>
              {busy ? common("saving") : t("edit.submit")}
            </DialogButton>
          </DialogActions>
        </form>
      </DialogContent>
    </Dialog>
  );
}
