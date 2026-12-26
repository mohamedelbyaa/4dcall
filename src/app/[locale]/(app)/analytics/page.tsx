import { getTranslations, setRequestLocale } from "next-intl/server";
import { AppHeader } from "@/components/layout/app-header";
import { AnalyticsPage, getAnalytics, loadFilters } from "@/features/analytics";

// 10.1 Overview.
export default async function AnalyticsRoute({
  params,
  searchParams,
}: PageProps<"/[locale]/analytics">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [nav, data] = await Promise.all([
    getTranslations("Nav"),
    getAnalytics("overview", await loadFilters(searchParams)),
  ]);

  return (
    <>
      <AppHeader section={nav("analytics")} />
      <main className="px-6 pt-10 pb-24">
        <AnalyticsPage data={data} tab="overview" />
      </main>
    </>
  );
}
