import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { LiveCallsPage, getLive } from "@/features/supervisor-quality";
import { ListPageSkeleton } from "@/features/voice-telephony";

// 8.2 Live calls.
export default async function LiveCallsRoute({ params }: PageProps<"/[locale]/live/calls">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [nav, t, data] = await Promise.all([
    getTranslations("Nav"),
    getTranslations("Live"),
    getLive(),
  ]);

  return (
    <>
      <AppHeader parent={{ label: nav("live"), href: "/live" }} section={t("calls.title")} />
      <main className="px-6 pt-10 pb-24">
        {/* Filters read the URL, so a prerendered page shows the skeleton first. */}
        <Suspense fallback={<ListPageSkeleton />}>
          <LiveCallsPage data={data} />
        </Suspense>
      </main>
    </>
  );
}
