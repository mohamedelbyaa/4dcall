"use client";

import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { Timer1 } from "@/components/icons";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { isEmail } from "@/features/organization";
import { Link, useRouter } from "@/i18n/navigation";
import { formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { LOCK_MINUTES, type SignInResult } from "../../lib/auth";
import { useAuthStore } from "../../lib/auth-store";
import { useTourStore } from "../../lib/tour-store";
import { signIn } from "../../services/auth";
import {
  AuthTitle,
  fieldClass,
  linkClass,
  Message,
  PasswordField,
  RequestFailed,
  SubmitButton,
  useRequest,
} from "./auth-parts";

/** 1.1 Sign in, with a wrong password and a locked account (Figma S1, S3, S4). */
export function SignInForm() {
  const t = useTranslations("Auth");
  const s = useTranslations("Auth.signIn");
  const router = useRouter();
  const rememberId = useId();
  const { email, notice } = useAuthStore();
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [checked, setChecked] = useState(false);
  const [result, setResult] = useState<SignInResult | null>(null);
  const { busy, failed, send } = useRequest();

  if (result?.state === "locked") {
    return <Locked until={result.until} onBack={() => setResult(null)} />;
  }
  const wrong = result?.state === "wrong" ? result : null;

  return (
    <>
      <AuthTitle title={s("title")}>{s("body")}</AuthTitle>
      {wrong ? (
        <Message tone="negative">{s("wrong", { count: wrong.left })}</Message>
      ) : (
        notice && <Message tone="positive">{s(notice)}</Message>
      )}
      {failed && <RequestFailed />}
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={async (e) => {
          e.preventDefault();
          setChecked(true);
          if (!isEmail(email) || !password) return;
          const answer = await send(() => signIn({ email, password, remember }));
          if (!answer) return;
          setResult(answer.value);
          if (answer.value.state !== "signedIn") return setPassword("");
          useAuthStore.setState({ notice: null });
          // First time here: the tours of this role open by themselves, once.
          useTourStore.setState({ offered: true });
          router.push("/home");
        }}
      >
        <FormField
          label={t("email")}
          type="email"
          autoComplete="username"
          ltr
          placeholder={t("emailPlaceholder")}
          className={fieldClass}
          value={email}
          onChange={(e) => useAuthStore.setState({ email: e.target.value })}
          error={checked && !isEmail(email) ? t("emailInvalid") : undefined}
        />
        <PasswordField
          label={t("password")}
          autoComplete="current-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setChecked(false);
          }}
          error={
            wrong && !password
              ? s("checkPassword")
              : checked && !password
                ? t("passwordRequired")
                : undefined
          }
        />
        {!wrong && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-mini">
            <label htmlFor={rememberId} className="flex cursor-pointer items-center gap-2">
              <Checkbox
                id={rememberId}
                className="size-4"
                checked={remember}
                onCheckedChange={(on) => setRemember(on === true)}
              />
              {s("remember")}
            </label>
            <Link href="/forgot-password" className={linkClass}>
              {s("forgot")}
            </Link>
          </div>
        )}
        <SubmitButton busy={busy}>{s("submit")}</SubmitButton>
      </form>
      {wrong ? (
        <p className="text-mini text-text-muted">
          {s("forgotLong")}{" "}
          <Link href="/forgot-password" className={linkClass}>
            {s("resetIt")}
          </Link>
        </p>
      ) : (
        <p className="text-mini text-text-muted">
          {s("new")} <span className="font-medium text-text-strong">{s("askAdmin")}</span>
        </p>
      )}
    </>
  );
}

function Locked({ until, onBack }: { until: number; onBack: () => void }) {
  const t = useTranslations("Auth.locked");
  const auth = useTranslations("Auth");
  return (
    <>
      <span className="flex size-14 items-center justify-center rounded-2xl bg-negative-bg text-negative">
        <Timer1 className="size-6" />
      </span>
      <div role="alert">
        <AuthTitle title={t("title", { count: LOCK_MINUTES })}>
          {t("body", { time: formatTime(new Date(until).toISOString(), "Asia/Riyadh") })}
        </AuthTitle>
      </div>
      <Message tone="info">{t("emailed")}</Message>
      <div className="flex flex-col gap-3">
        <Button asChild className={cn(fieldClass, "w-full")}>
          <Link href="/forgot-password">{t("reset")}</Link>
        </Button>
        <Button variant="outline" className={cn(fieldClass, "w-full")} onClick={onBack}>
          {auth("backToSignIn")}
        </Button>
      </div>
      <p className="text-mini text-text-muted">{t("stuck")}</p>
    </>
  );
}
