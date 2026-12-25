"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Mobile, Monitor, TickCircle } from "@/components/icons";
import { FormField } from "@/components/shared/form-field";
import { SectionCard } from "@/components/shared/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { daysAgo, formatAgo, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { passwordRules, strongPassword, type PasswordRule, type Session } from "../../lib/profile";
import { changePassword, signOutSessions } from "../../services/profile";
import { FormActions, useSave } from "./form-actions";

/** Password and signed-in devices (Figma P6). */
export function SecuritySettings({
  sessions,
  now,
  timeZone,
}: {
  sessions: Session[];
  now: number;
  timeZone: string;
}) {
  return (
    <div className="grid items-start gap-3 xl:grid-cols-2">
      <ChangePassword />
      <ActiveSessions sessions={sessions} now={now} timeZone={timeZone} />
    </div>
  );
}

const empty = { current: "", next: "", confirm: "" };

function ChangePassword() {
  const t = useTranslations("Profile.security");
  const [draft, setDraft] = useState(empty);
  const [checked, setChecked] = useState(false);
  const { state, run } = useSave();
  const field = (key: keyof typeof empty) => ({
    label: t(key),
    type: "password",
    autoComplete: key === "current" ? "current-password" : "new-password",
    value: draft[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setDraft({ ...draft, [key]: e.target.value }),
  });
  const mismatch = draft.confirm !== draft.next;
  return (
    <SectionCard title={t("password")} subtitle={t("passwordHint")}>
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setChecked(true);
          if (!draft.current || !strongPassword(draft.next) || mismatch) return;
          if (await run(() => changePassword(draft.current, draft.next), t("updated"))) {
            setDraft(empty);
            setChecked(false);
          }
        }}
      >
        <FormField
          {...field("current")}
          error={checked && !draft.current ? t("currentRequired") : undefined}
        />
        <FormField
          {...field("next")}
          error={checked && !strongPassword(draft.next) ? t("weak") : undefined}
        />
        <ul className="flex flex-col gap-1.5">
          {(Object.keys(passwordRules) as PasswordRule[]).map((rule) => (
            <Rule key={rule} met={passwordRules[rule](draft.next)}>
              {t(`rules.${rule}`)}
            </Rule>
          ))}
          {/* Only the server knows the old ones, so this is never ticked here. */}
          <Rule met={false}>{t("rules.history")}</Rule>
        </ul>
        <FormField {...field("confirm")} error={checked && mismatch ? t("mismatch") : undefined} />
        <FormActions
          state={state}
          dirty={Object.values(draft).some(Boolean)}
          saveLabel={t("update")}
        />
      </form>
    </SectionCard>
  );
}

function Rule({ met, children }: { met: boolean; children: string }) {
  const t = useTranslations("Profile.security");
  return (
    <li
      className={cn(
        "flex items-center gap-2 text-micro",
        met ? "text-positive" : "text-text-muted",
      )}
    >
      {met ? (
        <TickCircle className="size-3.5" />
      ) : (
        <span className="mx-[5px] size-1 rounded-full bg-current" />
      )}
      {children}
      {met && <span className="sr-only">({t("met")})</span>}
    </li>
  );
}

function ActiveSessions({
  sessions,
  now,
  timeZone,
}: {
  sessions: Session[];
  now: number;
  timeZone: string;
}) {
  const t = useTranslations("Profile.security");
  const common = useTranslations("Common");
  const locale = useLocale();
  const { state, run } = useSave();
  const signOut = (id: string) =>
    void run(
      () => signOutSessions(sessions, id),
      t(id === "others" ? "signedOutAll" : "signedOut"),
    );
  const seen = (at: string) => {
    const ago = formatAgo(at, now, locale);
    return daysAgo(at, new Date(now), timeZone) === 1 ? `${ago}, ${formatTime(at, timeZone)}` : ago;
  };
  return (
    <SectionCard title={t("sessions")} subtitle={t("sessionsHint")}>
      <ul className="flex flex-col divide-y divide-line">
        {sessions.map((s) => {
          const Icon = s.phone ? Mobile : Monitor;
          const device = t("device", { browser: s.browser, os: s.os });
          return (
            <li key={s.id} className="flex items-center gap-3 py-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-text-muted">
                <Icon className="size-4" />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <p className="flex flex-wrap items-center gap-2 text-body-xxs font-medium">
                  {device}
                  {s.current && <Badge variant="positive">{t("thisDevice")}</Badge>}
                </p>
                <p className="text-micro text-text-muted">
                  <bdi>{[s.city, s.country].filter(Boolean).join(", ")}</bdi> ·{" "}
                  {s.lastSeen ? seen(s.lastSeen) : t("activeNow")}
                </p>
              </div>
              {!s.current && (
                <Button
                  variant="outline"
                  className="h-8 rounded-lg px-3 text-mini"
                  aria-label={t("signOutOf", { device })}
                  disabled={state === "busy"}
                  onClick={() => signOut(s.id)}
                >
                  {t("signOut")}
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      {state === "failed" && (
        <p role="alert" className="text-micro text-negative">
          {common("failed")}
        </p>
      )}
      {sessions.length > 1 && (
        <Button
          variant="outline"
          className="h-10 self-start rounded-xl px-4 text-negative hover:text-negative"
          disabled={state === "busy"}
          onClick={() => signOut("others")}
        >
          {t("signOutOthers")}
        </Button>
      )}
    </SectionCard>
  );
}
