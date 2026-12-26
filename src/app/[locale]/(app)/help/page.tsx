import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { HelpCenter, TourList } from "@/features/onboarding-home";
import { getViewer } from "@/features/organization";

// 3.5 Help center. In development, ?as=supervisor and ?as=agent list the other roles' tours.
export default async function HelpRoute({ params, searchParams }: PageProps<"/[locale]/help">) {
  const [{ locale }, { as }] = await Promise.all([params, searchParams]);
  setRequestLocale(locale);
  const [t, viewer, shown] = await Promise.all([
    getTranslations("Help"),
    getViewer(),
    getViewer(as),
  ]);
  return (
    <>
      <AppHeader section={t("title")} />
      <main className="px-6 pt-10 pb-24">
        {/* The search and topic are in the URL. */}
        <Suspense>
          <HelpCenter>
            <TourList role={shown.role} appRole={viewer.role} />
          </HelpCenter>
        </Suspense>
      </main>
    </>
  );
}
