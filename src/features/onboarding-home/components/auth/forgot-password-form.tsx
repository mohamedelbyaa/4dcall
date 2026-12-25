"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { isEmail } from "@/features/organization";
import { cn } from "@/lib/utils";
import { useAuthStore } from "../../lib/auth-store";
import { requestPasswordReset } from "../../services/auth";
import {
  AuthTitle,
  BackToSignIn,
  fieldClass,
  RequestFailed,
  Resend,
  SubmitButton,
  useRequest,
} from "./auth-parts";

/** 1.2 Forgot password: ask for the link, then "check your email" (Figma F1, F2). */
export function ForgotPasswordForm() {
  const t = useTranslations("Auth.forgot");
  const auth = useTranslations("Auth");
  const email = useAuthStore((s) => s.email);
  const [checked, setChecked] = useState(false);
  const [sentAt, setSentAt] = useState<number | null>(null);
  const { busy, failed, send } = useRequest();
  const request = async () => (await send(() => requestPasswordReset(email.trim()))) !== null;

  if (sentAt !== null) {
    return (
      <>
        <div role="status">
          <AuthTitle title={t("sentTitle")}>{t("sentBody", { email: email.trim() })}</AuthTitle>
        </div>
        {failed && <RequestFailed />}
        <Button asChild className={cn(fieldClass, "w-full")}>
          <a href="mailto:">{t("openMail")}</a>
        </Button>
        <p className="text-mini text-text-muted">
          {t("missing")} <Resend sentAt={sentAt} onResend={request} />
        </p>
        <BackToSignIn />
      </>
    );
  }
  return (
    <>
      <AuthTitle title={t("title")}>{t("body")}</AuthTitle>
      {failed && <RequestFailed />}
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={async (e) => {
          e.preventDefault();
          setChecked(true);
          if (isEmail(email) && (await request())) setSentAt(Date.now());
        }}
      >
        <FormField
          label={auth("email")}
          type="email"
          autoComplete="username"
          ltr
          placeholder={auth("emailPlaceholder")}
          className={fieldClass}
          value={email}
          onChange={(e) => useAuthStore.setState({ email: e.target.value })}
          error={checked && !isEmail(email) ? auth("emailInvalid") : undefined}
        />
        <SubmitButton busy={busy}>{t("submit")}</SubmitButton>
      </form>
      <BackToSignIn />
    </>
  );
}
