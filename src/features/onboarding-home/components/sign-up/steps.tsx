"use client";

import { useTranslations } from "next-intl";
import { useId, useState, type ReactNode } from "react";
import {
  Call,
  Headphone,
  MagicStar,
  MessageQuestion,
  Whatsapp,
  type AppIcon,
} from "@/components/icons";
import { FormField } from "@/components/shared/form-field";
import { SelectField } from "@/components/shared/select-field";
import { SoonButton } from "@/components/shared/soon-button";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { isEmail } from "@/features/organization";
import { Link } from "@/i18n/navigation";
import { formatPhone, parsePhone } from "@/lib/phone";
import { cn } from "@/lib/utils";
import { CODE_LENGTH } from "../../lib/auth";
import {
  companyUses,
  customerChannels,
  firstSetups,
  goals,
  nextStep,
  teamSizes,
  toggle,
  type FirstSetup,
  type SignUpAnswers,
} from "../../lib/sign-up";
import { useSignUp } from "../../lib/sign-up-store";
import { createAccount, saveAnswers, sendCode, verifyCode } from "../../services/auth";
import {
  AuthTitle,
  BackToSignIn,
  fieldClass,
  linkClass,
  RequestFailed,
  Resend,
  SubmitButton,
  useRequest,
} from "../auth/auth-parts";
import { NewPasswordFields, useNewPassword } from "../auth/new-password-fields";
import { CodeField } from "./code-field";

type StepProps = { onFinish: () => void };

const goOn = () => useSignUp.setState((s) => ({ step: nextStep(s.step) }));
const answer = (change: Partial<SignUpAnswers>) =>
  useSignUp.setState((s) => ({ answers: { ...s.answers, ...change } }));

function HaveAccount() {
  const t = useTranslations("SignUp");
  return (
    <p className="text-mini text-text-muted">
      {t("haveAccount")}{" "}
      <Link href="/sign-in" className={linkClass}>
        {t("logIn")}
      </Link>
    </p>
  );
}

/** Google and Apple need a provider account first (not chosen yet). */
export function WelcomeStep() {
  const t = useTranslations("SignUp.welcome");
  const common = useTranslations("Common");
  const wide = cn(fieldClass, "w-full");
  return (
    <>
      <AuthTitle title={t("title")}>{t("body")}</AuthTitle>
      <div className="flex flex-col gap-2.5 *:w-full">
        <SoonButton variant="outline" className={wide} soonLabel={common("soon")}>
          {t("google")}
        </SoonButton>
        <SoonButton variant="outline" className={wide} soonLabel={common("soon")}>
          {t("apple")}
        </SoonButton>
        <Button variant="outline" className={wide} onClick={goOn}>
          {t("email")}
        </Button>
      </div>
      <HaveAccount />
    </>
  );
}

export function IdentityStep() {
  const t = useTranslations("SignUp");
  const auth = useTranslations("Auth");
  const { email, fullName } = useSignUp();
  const [checked, setChecked] = useState(false);
  return (
    <>
      <AuthTitle title={t("identity.title")}>{t("identity.body")}</AuthTitle>
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          setChecked(true);
          if (isEmail(email) && fullName.trim()) goOn();
        }}
      >
        <FormField
          label={auth("email")}
          type="email"
          autoComplete="email"
          ltr
          placeholder={auth("emailPlaceholder")}
          className={fieldClass}
          value={email}
          onChange={(e) => useSignUp.setState({ email: e.target.value })}
          error={checked && !isEmail(email) ? auth("emailInvalid") : undefined}
        />
        <FormField
          label={auth("fullName")}
          autoComplete="name"
          className={fieldClass}
          value={fullName}
          onChange={(e) => useSignUp.setState({ fullName: e.target.value })}
          error={checked && !fullName.trim() ? auth("fullNameRequired") : undefined}
        />
        <SubmitButton busy={false}>{t("continue")}</SubmitButton>
      </form>
      <HaveAccount />
    </>
  );
}

export function MobileStep() {
  const t = useTranslations("SignUp.mobile");
  const saved = useSignUp((s) => s.mobile);
  const [typed, setTyped] = useState(saved && formatPhone(saved));
  const [problem, setProblem] = useState<"tooShort" | "invalid" | null>(null);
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
          const phone = parsePhone(typed);
          if ("problem" in phone) return setProblem(phone.problem);
          setProblem(null);
          if (!(await send(() => sendCode(phone.e164)))) return;
          useSignUp.setState({ mobile: phone.e164 });
          goOn();
        }}
      >
        <FormField
          label={t("label")}
          type="tel"
          autoComplete="tel"
          ltr
          placeholder="055 123 4567"
          className={fieldClass}
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          error={problem ? t(problem) : undefined}
        />
        <SubmitButton busy={busy}>{t("submit")}</SubmitButton>
      </form>
    </>
  );
}

export function CodeStep() {
  const t = useTranslations("SignUp.code");
  const mobile = useSignUp((s) => s.mobile);
  // The step only opens after a tap in the browser, so its own clock is safe to read.
  const [sentAt] = useState(() => Date.now());
  const [code, setCode] = useState("");
  const [problem, setProblem] = useState<"incomplete" | "wrong" | null>(null);
  const { busy, failed, send } = useRequest();
  return (
    <>
      <AuthTitle title={t("title")}>{t("body", { phone: formatPhone(mobile) })}</AuthTitle>
      {failed && <RequestFailed />}
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={async (e) => {
          e.preventDefault();
          if (code.length < CODE_LENGTH) return setProblem("incomplete");
          const right = await send(() => verifyCode(mobile, code));
          if (right?.value) return goOn();
          if (right) {
            setProblem("wrong");
            setCode("");
          }
        }}
      >
        <CodeField
          label={t("label")}
          value={code}
          onChange={(next) => {
            setCode(next);
            setProblem(null);
          }}
          error={problem ? t(problem) : undefined}
        />
        <p className="text-mini text-text-muted">
          <Resend
            sentAt={sentAt}
            onResend={async () => (await send(() => sendCode(mobile))) !== null}
          />
        </p>
        <SubmitButton busy={busy}>{t("submit")}</SubmitButton>
      </form>
      <BackToSignIn />
    </>
  );
}

export function PasswordStep() {
  const t = useTranslations("SignUp.password");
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
          if (!password.check()) return;
          const { email, fullName, mobile } = useSignUp.getState();
          const account = {
            email: email.trim(),
            fullName: fullName.trim(),
            mobile,
            password: password.next,
          };
          if (await send(() => createAccount(account))) goOn();
        }}
      >
        <NewPasswordFields value={password} />
        <SubmitButton busy={busy}>{t("submit")}</SubmitButton>
      </form>
    </>
  );
}

const useIcon: Record<(typeof companyUses)[number], AppIcon> = {
  line: Call,
  whatsapp: Whatsapp,
  replace: Headphone,
  other: MessageQuestion,
};

export function CompanyStep() {
  const t = useTranslations("SignUp");
  const use = useSignUp((s) => s.answers.use);
  const [checked, setChecked] = useState(false);
  return (
    <>
      <AuthTitle title={t("company.title")}>{t("company.body")}</AuthTitle>
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          setChecked(true);
          if (use) goOn();
        }}
      >
        <SelectField
          label={t("company.label")}
          value={use}
          placeholder={t("company.placeholder")}
          className="h-11! rounded-xl"
          options={companyUses.map((value) => {
            const Icon = useIcon[value];
            return { value, label: t(`company.uses.${value}`), icon: <Icon className="size-4" /> };
          })}
          onChange={(value) => answer({ use: value })}
          error={checked && !use ? t("company.required") : undefined}
        />
        <SubmitButton busy={false}>{t("continue")}</SubmitButton>
      </form>
    </>
  );
}

const chip =
  "flex h-9 cursor-pointer items-center rounded-xl border border-line-strong bg-page px-3 text-body-xxs outline-none has-checked:border-accent-text has-checked:bg-surface-muted has-checked:font-medium has-checked:text-accent-text has-focus-visible:ring-2 has-focus-visible:ring-ring/50";

/** A question answered by tapping chips: one of them, or several. */
function ChipQuestion<T extends string>({
  title,
  options,
  value,
  many,
  onPick,
}: {
  title: string;
  options: readonly { value: T; label: ReactNode }[];
  value: readonly T[];
  many?: boolean;
  onPick: (value: T) => void;
}) {
  const name = useId();
  return (
    <fieldset className="flex flex-col gap-2.5">
      <legend className="float-start w-full text-body-xxs font-medium">{title}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className={chip}>
            <input
              type={many ? "checkbox" : "radio"}
              name={name}
              className="sr-only"
              checked={value.includes(o.value)}
              onChange={() => onPick(o.value)}
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function useFinish(onFinish: () => void) {
  const request = useRequest();
  const finish = async () => {
    if (await request.send(() => saveAnswers(useSignUp.getState().answers))) onFinish();
  };
  return { ...request, finish };
}

export function QuestionsStep({ onFinish }: StepProps) {
  const t = useTranslations("SignUp");
  const q = useTranslations("SignUp.questions");
  const { fullName, answers } = useSignUp();
  const { busy, failed, finish } = useFinish(onFinish);
  return (
    <>
      <AuthTitle title={q("title", { name: fullName.trim().split(/\s+/)[0] })}>
        {q("body")}
      </AuthTitle>
      {failed && <RequestFailed />}
      <form
        className="flex flex-col gap-6"
        onSubmit={(e) => {
          e.preventDefault();
          goOn();
        }}
      >
        <ChipQuestion
          title={q("size")}
          options={teamSizes.map((value) => ({ value, label: <bdi dir="ltr">{value}</bdi> }))}
          value={answers.size ? [answers.size] : []}
          onPick={(size) => answer({ size })}
        />
        <ChipQuestion
          many
          title={q("channels")}
          options={customerChannels.map((value) => ({ value, label: q(`channel.${value}`) }))}
          value={answers.channels}
          onPick={(channel) => answer({ channels: toggle(answers.channels, channel) })}
        />
        <ChipQuestion
          title={q("priority")}
          options={goals.map((value) => ({ value, label: q(`goal.${value}`) }))}
          value={answers.goal ? [answers.goal] : []}
          onPick={(goal) => answer({ goal })}
        />
        <SubmitButton busy={busy}>{t("continue")}</SubmitButton>
      </form>
      <button
        type="button"
        disabled={busy}
        className={cn(linkClass, "self-start text-mini")}
        onClick={() => {
          answer({ first: [] });
          void finish();
        }}
      >
        {q("skip")}
      </button>
    </>
  );
}

const setupIcon: Record<FirstSetup, AppIcon> = { voice: Call, whatsapp: Whatsapp, ai: MagicStar };

export function FirstStep({ onFinish }: StepProps) {
  const t = useTranslations("SignUp");
  const f = useTranslations("SignUp.first");
  const id = useId();
  const first = useSignUp((s) => s.answers.first);
  const { busy, failed, finish } = useFinish(onFinish);
  return (
    <div className="m-auto flex w-full max-w-[850px] flex-col items-center gap-8 py-10 text-center">
      <div className="flex max-w-[560px] flex-col gap-2">
        <h1 className="text-h4 leading-tight font-medium">{f("title")}</h1>
        <p className="text-body-xxs text-text-muted">{f("body")}</p>
      </div>
      {failed && <RequestFailed />}
      <ul className="grid w-full gap-3 text-start md:grid-cols-3">
        {firstSetups.map((key) => {
          const Icon = setupIcon[key];
          return (
            <li key={key}>
              <label
                htmlFor={`${id}-${key}`}
                className="flex h-full cursor-pointer flex-col gap-3 rounded-3xl border border-line bg-surface p-5 has-data-[state=checked]:border-accent-text"
              >
                <span className="flex items-start justify-between">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-surface-muted text-accent-text">
                    <Icon className="size-[18px]" />
                  </span>
                  <Checkbox
                    id={`${id}-${key}`}
                    aria-describedby={`${id}-${key}-body`}
                    aria-label={f(`${key}.title`)}
                    checked={first.includes(key)}
                    onCheckedChange={() => answer({ first: toggle(first, key) })}
                  />
                </span>
                <span className="text-sm font-semibold">{f(`${key}.title`)}</span>
                <span id={`${id}-${key}-body`} className="text-mini text-text-muted">
                  {f(`${key}.body`)}
                </span>
                {first[0] === key && (
                  <span className="text-micro font-medium text-accent-text">{f("top")}</span>
                )}
              </label>
            </li>
          );
        })}
      </ul>
      <Button
        className="h-11 rounded-xl px-8"
        disabled={busy || first.length === 0}
        onClick={() => void finish()}
      >
        {t("continue")}
      </Button>
      <button
        type="button"
        disabled={busy}
        className="rounded-md text-mini text-text-muted outline-none hover:text-text-strong hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
        onClick={() => {
          answer({ first: [] });
          void finish();
        }}
      >
        {f("skip")}
      </button>
    </div>
  );
}
