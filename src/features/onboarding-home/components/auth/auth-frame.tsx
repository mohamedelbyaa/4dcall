import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { LanguageLinks, Logo } from "./brand";

/** Placeholder names from the design. Replace with real customers before launch. */
const customers = ["Northstar", "Riyadh Retail", "MaridTech", "Mimarwise"];

/** Frame of the sign-in pages (Figma S1 – F3, "v4"): the form, and what 4DCall is beside it. */
export function AuthFrame({ children }: { children: ReactNode }) {
  const t = useTranslations("Auth");
  const app = useTranslations("App");
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center justify-between gap-3 px-5 py-6 sm:px-10">
        <p className="flex items-center gap-2.5 font-heading text-h8 font-medium text-text-strong">
          <Logo />
          <bdi>{app("name")}</bdi>
        </p>
        <LanguageLinks />
      </header>
      <main className="flex flex-1 items-center justify-center px-4 pt-2 pb-16">
        <div className="grid w-full max-w-[1040px] rounded-[32px] border border-line bg-surface p-2 lg:min-h-[620px] lg:grid-cols-2">
          <div className="flex flex-col justify-center gap-5 px-4 py-10 sm:px-12">
            {children}
            <p className="text-micro text-text-muted">{t("terms")}</p>
          </div>
          <Promo />
        </div>
      </main>
    </div>
  );
}

function Promo() {
  const t = useTranslations("Auth.promo");
  return (
    <aside className="hidden flex-col items-center justify-center gap-7 rounded-3xl bg-page px-8 text-center lg:flex">
      <span className="relative flex size-24 items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-brand opacity-25 blur-2xl"
        />
        <Logo size={84} className="relative" />
      </span>
      <div className="flex flex-col gap-2">
        <h2 className="text-h7 font-medium">{t("title")}</h2>
        <p className="max-w-[340px] text-body-xxs text-text-muted">{t("body")}</p>
      </div>
      <ul className="flex flex-wrap justify-center gap-2">
        {(["number", "transcript", "languages"] as const).map((key) => (
          <li key={key} className="rounded-full border border-line px-3 py-1.5 text-mini">
            {t(key)}
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-2">
        <p className="text-micro text-text-muted">{t("trusted")}</p>
        <ul className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-body-xxs font-semibold text-accent-text">
          {customers.map((name) => (
            <li key={name}>
              <bdi>{name}</bdi>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
