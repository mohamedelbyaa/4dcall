import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AppHeader } from "@/components/layout/app-header";
import { AnalyticsPage, getAnalytics, loadFilters, reportTabs } from "@/features/analytics";

// 10.2 – 10.11, one page per report. The overview is /analytics itself.
export default async function AnalyticsTabRoute({
  params,
  searchParams,
}: PageProps<"/[locale]/analytics/[tab]">) {
  const { locale, tab: slug } = await params;
  setRequestLocale(locale);
  const tab = reportTabs.find((key) => key === slug);
  if (!tab || tab === "overview") notFound();
  const [nav, t, data] = await Promise.all([
    getTranslations("Nav"),
    getTranslations("Analytics.tabs"),
    getAnalytics(tab, await loadFilters(searchParams)),
  ]);

  return (
    <>
      <AppHeader parent={{ label: nav("analytics"), href: "/analytics" }} section={t(tab)} />
      <main className="px-6 pt-10 pb-24">
        <AnalyticsPage data={data} tab={tab} />
      </main>
    </>
  );
}
