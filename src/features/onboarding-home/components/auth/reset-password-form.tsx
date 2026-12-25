"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useAuthStore } from "../../lib/auth-store";
import { resetPassword } from "../../services/auth";
import { AuthTitle, RequestFailed, SubmitButton, useRequest } from "./auth-parts";
import { NewPasswordFields, useNewPassword } from "./new-password-fields";

/** Set a new password, from the link in the email (Figma F3). */
export function ResetPasswordForm({ token }: { token: string }) {
  const t = useTranslations("Auth.reset");
  const router = useRouter();
  const password = useNewPassword();
  const { busy, failed, send } = useRequest();
  return (
    <>
      <AuthTitle title={t("title")}>{t("body")}</AuthTitle>
      {failed && <RequestFailed />}
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!password.check() || !(await send(() => resetPassword(token, password.next)))) return;
          useAuthStore.setState({ notice: "passwordSaved" });
          router.push("/sign-in");
        }}
      >
        <NewPasswordFields value={password} history />
        <SubmitButton busy={busy}>{t("submit")}</SubmitButton>
      </form>
    </>
  );
}
