"use client";

import { useTranslations } from "next-intl";
import { useId } from "react";
import { ChipsField } from "@/components/shared/chips-field";
import { FormField } from "@/components/shared/form-field";
import { SectionCard } from "@/components/shared/section-card";
import { SelectField } from "@/components/shared/select-field";
import { useDirection } from "@/components/ui/direction";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { AgentDraft, Skill } from "../../lib/types";

const languages = ["Arabic", "English"];
const roles = ["agent", "supervisor", "admin"] as const;

/** Step 1 (Figma 628:62666): who they are, their team and role. */
export function DetailsStep({
  draft,
  problems,
  emailTaken,
  teams,
  viewerName,
  now,
  onChange,
}: {
  draft: AgentDraft;
  /** Fields to mark. Empty until the first "Continue". */
  problems: readonly string[];
  emailTaken: boolean;
  teams: string[];
  viewerName: string;
  now: number;
  onChange: (patch: Partial<AgentDraft>) => void;
}) {
  const t = useTranslations("Agents.add.details");
  const role = useTranslations("Organization.roles.names");
  const skillName = useTranslations("Agents.skillNames");
  const id = useId();
  const dir = useDirection();
  const { skills } = draft.routing;

  // A language is a skill, so step 3 shows it with its level.
  const setLanguages = (names: string[]) => {
    const added = names
      .filter((name) => !skills.some((s) => s.name === name))
      .map((name): Skill => ({
        name,
        level: "good",
        setBy: viewerName,
        since: new Date(now).toISOString(),
      }));
    const kept = skills.filter((s) => !languages.includes(s.name) || names.includes(s.name));
    onChange({ routing: { ...draft.routing, skills: [...kept, ...added] } });
  };

  return (
    <>
      <SectionCard title={t("who.title")} subtitle={t("who.subtitle")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label={`${t("name")} *`}
            required
            value={draft.name}
            maxLength={80}
            error={problems.includes("name") ? t("nameRequired") : undefined}
            onChange={(e) => onChange({ name: e.target.value })}
          />
          <FormField
            label={t("publicName")}
            hint={t("publicNameHint")}
            value={draft.publicName}
            maxLength={40}
            onChange={(e) => onChange({ publicName: e.target.value })}
          />
          <FormField
            ltr
            required
            type="email"
            label={`${t("email")} *`}
            value={draft.email}
            hint={t("emailHint")}
            error={
              emailTaken
                ? t("emailTaken")
                : problems.includes("email")
                  ? t("emailInvalid")
                  : undefined
            }
            onChange={(e) => onChange({ email: e.target.value })}
          />
          <FormField
            ltr
            type="tel"
            label={t("mobile")}
            placeholder={t("mobilePlaceholder")}
            value={draft.mobile}
            error={problems.includes("mobile") ? t("mobileInvalid") : undefined}
            onChange={(e) => onChange({ mobile: e.target.value })}
          />
          <FormField
            label={t("jobTitle")}
            value={draft.jobTitle}
            maxLength={60}
            onChange={(e) => onChange({ jobTitle: e.target.value })}
          />
          <ChipsField
            label={t("languages")}
            value={languages.filter((l) => skills.some((s) => s.name === l))}
            options={languages.map((l) => ({ value: l, label: skillName(l) }))}
            addLabel={t("addLanguage")}
            removeLabel={(name) => t("removeLanguage", { name })}
            onChange={setLanguages}
          />
        </div>
      </SectionCard>
      <SectionCard title={t("role.title")} subtitle={t("role.subtitle")}>
        <RadioGroup
          dir={dir}
          aria-label={t("role.label")}
          value={draft.role}
          onValueChange={(v) => onChange({ role: v as AgentDraft["role"] })}
          className="gap-2"
        >
          {roles.map((r) => (
            <label
              key={r}
              htmlFor={`${id}-${r}`}
              className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line p-4 has-data-[state=checked]:border-accent-text"
            >
              <RadioGroupItem id={`${id}-${r}`} value={r} className="mt-0.5" />
              <span className="flex flex-col gap-0.5">
                <span className="text-body-xxs font-medium text-text-strong">{role(r)}</span>
                <span className="text-micro text-text-muted">{t(`role.about.${r}`)}</span>
              </span>
            </label>
          ))}
        </RadioGroup>
        {draft.role !== "admin" && (
          <SelectField
            label={t("team")}
            value={draft.team}
            placeholder={t("pickTeam")}
            error={problems.includes("team") ? t("teamRequired") : undefined}
            options={teams.map((v) => ({ value: v, label: v }))}
            onChange={(team) => onChange({ team })}
          />
        )}
      </SectionCard>
    </>
  );
}
