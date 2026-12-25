"use client";

import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { FormField } from "@/components/shared/form-field";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import { formatPhone } from "@/lib/phone";
import { checkPersonal, photoProblem, type Personal } from "../../lib/profile";
import { saveProfile } from "../../services/profile";
import { UserAvatar } from "../account-menu/user-avatar";
import { FormActions, useSave } from "./form-actions";

const editable = (p: Personal): Personal => ({ ...p, mobile: p.mobile && formatPhone(p.mobile) });

/** Name, contact details and photo (Figma P4). */
export function PersonalForm({ saved }: { saved: Personal }) {
  const t = useTranslations("Profile.personal");
  const [draft, setDraft] = useState(() => editable(saved));
  const [checked, setChecked] = useState(false);
  const [photoError, setPhotoError] = useState<"type" | "size" | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const { state, run } = useSave();

  const result = checkPersonal(draft);
  const dirty = JSON.stringify(draft) !== JSON.stringify(editable(saved));
  const error = (key: keyof Personal) => {
    const problem = checked && !result.ok && result.errors[key];
    return problem ? t(`errors.${problem}`) : undefined;
  };
  const field = (key: Exclude<keyof Personal, "photo">) => ({
    label: t(`fields.${key}`),
    value: draft[key],
    error: error(key),
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setDraft({ ...draft, [key]: e.target.value }),
  });

  return (
    <SectionCard title={t("title")} subtitle={t("subtitle")}>
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={async (e) => {
          e.preventDefault();
          setChecked(true);
          if (!result.ok) return;
          if (await run(() => saveProfile("personal", result.value), t("saved"))) {
            setDraft(editable(result.value));
            setChecked(false);
          }
        }}
      >
        <div className="flex flex-wrap items-center gap-4">
          <UserAvatar
            name={draft.fullName}
            photo={draft.photo}
            className="size-[72px] rounded-2xl text-h7"
          />
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                className="h-9 rounded-xl px-3.5"
                onClick={() => file.current?.click()}
              >
                {t("upload")}
              </Button>
              {draft.photo && (
                <Button
                  type="button"
                  variant="ghost"
                  className="h-9 rounded-xl px-3.5 text-text-muted"
                  onClick={() => setDraft({ ...draft, photo: null })}
                >
                  {t("remove")}
                </Button>
              )}
            </div>
            <p
              role={photoError ? "alert" : undefined}
              className={photoError ? "text-micro text-negative" : "text-micro text-text-muted"}
            >
              {photoError ? t(`photoErrors.${photoError}`) : t("photoHint")}
            </p>
            <input
              ref={file}
              type="file"
              accept="image/png,image/jpeg"
              hidden
              aria-label={t("upload")}
              onChange={(e) => {
                const picked = e.target.files?.[0];
                // The same file can be picked again after a mistake.
                e.target.value = "";
                if (!picked) return;
                const problem = photoProblem(picked);
                setPhotoError(problem);
                if (!problem) setDraft({ ...draft, photo: URL.createObjectURL(picked) });
              }}
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField {...field("fullName")} autoComplete="name" maxLength={80} />
          <FormField {...field("displayName")} autoComplete="nickname" maxLength={40} />
          <FormField {...field("email")} hint={t("managed")} ltr disabled />
          <FormField {...field("extension")} hint={t("managed")} ltr disabled />
          <FormField
            {...field("mobile")}
            type="tel"
            autoComplete="tel"
            placeholder="+966 5X XXX XXXX"
            ltr
          />
          <FormField
            {...field("jobTitle")}
            autoComplete="organization-title"
            placeholder={t("jobTitlePlaceholder")}
            maxLength={80}
          />
        </div>
        <FormActions
          state={state}
          dirty={dirty}
          saveLabel={t("save")}
          onCancel={() => {
            setDraft(editable(saved));
            setChecked(false);
            setPhotoError(null);
          }}
        />
      </form>
    </SectionCard>
  );
}
