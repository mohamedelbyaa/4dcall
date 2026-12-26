import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { AutomationTabs } from "@/features/ai-automation";
import { FlowsPage, getFlows, ListPageSkeleton } from "@/features/voice-telephony";

// AI automation (12.x). Its first ready tab is Call flows (11.8).
export default async function AutomationRoute({ params }: PageProps<"/[locale]/automation">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, data] = await Promise.all([getTranslations("Automation"), getFlows()]);

  return (
    <>
      <AppHeader section={t("title")} />
      <main className="px-6 pt-10 pb-24">
        {/* The filters read the URL, so a prerendered page shows the skeleton first. */}
        <Suspense fallback={<ListPageSkeleton />}>
          <FlowsPage data={data} tabs={<AutomationTabs active="callFlows" />} />
        </Suspense>
      </main>
    </>
  );
}
