"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { ArrowLeft } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useRouter } from "@/i18n/navigation";
import { landingPage, previousStep, signUpSteps, type SignUpStep } from "../../lib/sign-up";
import { useSignUp } from "../../lib/sign-up-store";
import { useTourStore } from "../../lib/tour-store";
import { LanguageLinks, Logo } from "../auth/brand";
import { ProductScene, type Scene } from "./product-scene";
import {
  CodeStep,
  CompanyStep,
  FirstStep,
  IdentityStep,
  MobileStep,
  PasswordStep,
  QuestionsStep,
  WelcomeStep,
} from "./steps";

/** Each step and the picture beside it. The last one uses the whole width. */
const screens: Record<SignUpStep, [(props: { onFinish: () => void }) => React.ReactNode, Scene?]> =
  {
    welcome: [WelcomeStep, "inbox"],
    identity: [IdentityStep, "inbox"],
    mobile: [MobileStep, "inbox"],
    code: [CodeStep, "floor"],
    password: [PasswordStep, "transcript"],
    company: [CompanyStep, "inbox"],
    questions: [QuestionsStep, "transcript"],
    first: [FirstStep],
  };

/** Create an account and tell us what to set up (Figma O1 – O7, "v3"). */
export function SignUp() {
  const t = useTranslations("SignUp");
  const auth = useTranslations("Auth");
  const router = useRouter();
  const step = useSignUp((s) => s.step);
  const [Step, scene] = screens[step];
  const at = signUpSteps.indexOf(step) + 1;
  const total = signUpSteps.length;

  // A new step starts at its title, for screen readers too.
  const main = useRef<HTMLElement>(null);
  const shown = useRef(step);
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    window.scrollTo(0, 0);
    if (!main.current?.contains(document.activeElement)) main.current?.focus();
  }, [step]);

  const onFinish = () => {
    useTourStore.setState({ offered: true });
    router.push(landingPage(useSignUp.getState().answers.first));
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="relative grid h-16 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-3 border-b border-line bg-surface px-4 sm:px-6">
        <div className="flex items-center gap-3">
          {step !== "welcome" && (
            <Button
              variant="quiet"
              size="icon"
              aria-label={t("back")}
              onClick={() => useSignUp.setState({ step: previousStep(step) })}
            >
              <ArrowLeft className="size-[18px] rtl:rotate-180" />
            </Button>
          )}
          <Logo />
        </div>
        <p className="text-body-xxs font-medium max-sm:hidden">
          {t(step === "welcome" ? "createTitle" : "setupTitle")}
        </p>
        <div className="flex justify-end max-sm:col-start-3">
          <LanguageLinks />
        </div>
        <Progress
          value={(at / total) * 100}
          aria-label={t("progress", { step: at, total })}
          className="absolute inset-x-0 -bottom-px h-0.5 rounded-none"
        />
      </header>
      <main ref={main} tabIndex={-1} className="flex flex-1 gap-6 p-4 outline-none">
        {scene ? (
          <>
            <div className="flex flex-1 flex-col justify-center gap-6 px-2 py-10 sm:px-12 xl:px-24">
              <div key={step} className="my-auto flex w-full max-w-[400px] flex-col gap-6">
                <Step onFinish={onFinish} />
              </div>
              <p className="text-micro text-text-muted">{auth("terms")}</p>
            </div>
            <ProductScene scene={scene} />
          </>
        ) : (
          <Step onFinish={onFinish} />
        )}
      </main>
    </div>
  );
}
