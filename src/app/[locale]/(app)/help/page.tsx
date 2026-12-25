import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { HelpCenter } from "@/features/onboarding-home";

// 3.5 Help center.
export default async function HelpRoute({ params }: PageProps<"/[locale]/help">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Help");
  return (
    <>
      <AppHeader section={t("title")} />
      <main className="px-6 pt-5 pb-24">
        {/* The search and topic are in the URL. */}
        <Suspense>
          <HelpCenter />
        </Suspense>
      </main>
    </>
  );
}
