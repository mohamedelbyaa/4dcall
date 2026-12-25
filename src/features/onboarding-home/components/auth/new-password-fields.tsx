"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { strongPassword } from "../../lib/profile";
import { PasswordRules } from "../password-rules";
import { PasswordField } from "./auth-parts";

/** A new password typed twice. `check` shows what is wrong and says whether it can be sent. */
export function useNewPassword() {
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [checked, setChecked] = useState(false);
  return {
    next,
    setNext,
    confirm,
    setConfirm,
    checked,
    check: () => {
      setChecked(true);
      return strongPassword(next) && next === confirm;
    },
  };
}

export function NewPasswordFields({
  value: v,
  history,
}: {
  value: ReturnType<typeof useNewPassword>;
  history?: boolean;
}) {
  const t = useTranslations("Auth");
  return (
    <>
      <PasswordField
        label={t("newPassword")}
        autoComplete="new-password"
        value={v.next}
        onChange={(e) => v.setNext(e.target.value)}
        error={v.checked && !strongPassword(v.next) ? t("weak") : undefined}
      />
      <PasswordField
        label={t("confirmPassword")}
        autoComplete="new-password"
        value={v.confirm}
        onChange={(e) => v.setConfirm(e.target.value)}
        error={v.checked && v.next !== v.confirm ? t("mismatch") : undefined}
      />
      <PasswordRules password={v.next} history={history} />
    </>
  );
}
