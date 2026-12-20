import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { Link } from "@/i18n/navigation";

// Placeholder only. Real screens start in M1 (app shell).
export default function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations();
  const other = locale === "ar" ? "en" : "ar";

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-start justify-center gap-4 px-6">
      <h1 className="text-h4">{t("App.name")}</h1>
      <p>{t("App.placeholder")}</p>
      <Link href="/" locale={other} className="text-link underline-offset-4 hover:underline">
        {t("Locale.switchTo")}
      </Link>
    </main>
  );
}
