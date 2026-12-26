import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { getNumbers, ListPageSkeleton, NumbersPage } from "@/features/voice-telephony";

// 11.2 Phone numbers.
export default async function NumbersRoute({ params }: PageProps<"/[locale]/channels/numbers">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, nav, data] = await Promise.all([
    getTranslations("Numbers"),
    getTranslations("Nav"),
    getNumbers(),
  ]);

  return (
    <>
      <AppHeader section={t("crumb")} parent={{ label: nav("channels"), href: "/channels" }} />
      <main className="px-6 pt-10 pb-24">
        {/* The filters read the URL, so a prerendered page shows the skeleton first. */}
        <Suspense fallback={<ListPageSkeleton />}>
          <NumbersPage data={data} />
        </Suspense>
      </main>
    </>
  );
}
