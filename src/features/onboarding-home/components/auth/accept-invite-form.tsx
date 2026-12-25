"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { FormField } from "@/components/shared/form-field";
import { InitialsAvatar } from "@/components/ui/initials-avatar";
import { useRouter } from "@/i18n/navigation";
import { initialsOf } from "@/lib/initials";
import type { Invite } from "../../lib/auth";
import { useAuthStore } from "../../lib/auth-store";
import { acceptInvite } from "../../services/auth";
import { AuthTitle, fieldClass, RequestFailed, SubmitButton, useRequest } from "./auth-parts";
import { NewPasswordFields, useNewPassword } from "./new-password-fields";

/** 1.3 Accept invite: name and password, then sign in (Figma Flow 03). */
export function AcceptInviteForm({ token, invite }: { token: string; invite: Invite }) {
  const t = useTranslations("Auth.invite");
  const auth = useTranslations("Auth");
  const role = useTranslations("Organization.roles.names");
  const router = useRouter();
  const [fullName, setFullName] = useState(invite.fullName);
  const [checked, setChecked] = useState(false);
  const password = useNewPassword();
  const { busy, failed, send } = useRequest();
  return (
    <>
      <AuthTitle title={t("title")}>{t("body")}</AuthTitle>
      <div className="flex items-center gap-3 rounded-2xl bg-surface-muted p-3">
        <InitialsAvatar initials={initialsOf(invite.from)} />
        <div className="min-w-0">
          <p className="truncate text-body-xxs font-medium text-text-strong">
            {t("from", { name: invite.from })}
          </p>
          <p className="truncate text-micro text-text-muted">
            {t("role", { org: invite.org, role: role(invite.role) })}
          </p>
        </div>
      </div>
      {failed && <RequestFailed />}
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={async (e) => {
          e.preventDefault();
          setChecked(true);
          const strong = password.check();
          if (!fullName.trim() || !strong) return;
          const input = { fullName: fullName.trim(), password: password.next };
          if (!(await send(() => acceptInvite(token, input)))) return;
          useAuthStore.setState({ email: invite.email, notice: "joined" });
          router.push("/sign-in");
        }}
      >
        <FormField
          label={auth("fullName")}
          autoComplete="name"
          className={fieldClass}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          error={checked && !fullName.trim() ? auth("fullNameRequired") : undefined}
        />
        <NewPasswordFields value={password} />
        <SubmitButton busy={busy}>{t("submit", { org: invite.org })}</SubmitButton>
      </form>
      <p className="text-micro text-text-muted">{t("emailNote", { email: invite.email })}</p>
    </>
  );
}
