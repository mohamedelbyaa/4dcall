"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { RadioField } from "@/components/shared/radio-field";
import { SectionCard } from "@/components/shared/section-card";
import { SelectField } from "@/components/shared/select-field";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { dateFormats, profileTimeZones, startPages, type Preferences } from "../../lib/profile";
import { saveProfile } from "../../services/profile";
import { FormActions, useSave } from "./form-actions";

/** What each format makes of the same day, so nobody has to read "dd/MM/yyyy". */
const dateExample: Record<Preferences["dateFormat"], string> = {
  "d MMM yyyy": "3 Dec 2026",
  "dd/MM/yyyy": "03/12/2026",
  "yyyy-MM-dd": "2026-12-03",
};

/** Language and formats, for this user only (Figma P5). */
export function PreferencesForm({ saved }: { saved: Preferences }) {
  const t = useTranslations("Profile.preferences");
  const nav = useTranslations("Nav");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const [language, setLanguage] = useState(locale);
  const [draft, setDraft] = useState(saved);
  const { state, run } = useSave();
  const dirty = language !== locale || JSON.stringify(draft) !== JSON.stringify(saved);

  return (
    <SectionCard title={t("title")} subtitle={t("subtitle")}>
      <form
        className="flex flex-col gap-5"
        onSubmit={async (e) => {
          e.preventDefault();
          const ok = await run(() => saveProfile("preferences", draft), t("saved"));
          // The language is part of the address, so the page opens again in the new one.
          if (ok && language !== locale) router.replace(pathname, { locale: language });
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label={t("language")}
            value={language}
            options={[
              { value: "ar", label: "العربية" },
              { value: "en", label: "English" },
            ]}
            onChange={setLanguage}
          />
          <SelectField
            label={t("timeZone")}
            value={draft.timeZone}
            options={profileTimeZones.map((value) => ({ value, label: `\u2066${value}\u2069` }))}
            onChange={(timeZone) => setDraft({ ...draft, timeZone })}
          />
          <SelectField
            label={t("dateFormat")}
            value={draft.dateFormat}
            options={dateFormats.map((value) => ({
              value,
              label: `\u2066${dateExample[value]}\u2069`,
            }))}
            onChange={(dateFormat) => setDraft({ ...draft, dateFormat })}
          />
          <SelectField
            label={t("startPage")}
            value={draft.startPage}
            options={startPages.map((value) => ({ value, label: nav(value) }))}
            onChange={(startPage) => setDraft({ ...draft, startPage })}
          />
          <RadioField
            label={t("timeFormat")}
            value={draft.timeFormat}
            options={[
              { value: "24", label: t("hours24") },
              { value: "12", label: t("hours12") },
            ]}
            onChange={(timeFormat) => setDraft({ ...draft, timeFormat })}
          />
        </div>
        <FormActions
          state={state}
          dirty={dirty}
          saveLabel={t("save")}
          onCancel={() => {
            setDraft(saved);
            setLanguage(locale);
          }}
        />
      </form>
    </SectionCard>
  );
}
