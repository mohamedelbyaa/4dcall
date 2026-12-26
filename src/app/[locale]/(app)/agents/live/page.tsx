import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { AgentsLivePage, getLive } from "@/features/supervisor-quality";
import { ListPageSkeleton } from "@/features/voice-telephony";

// 17.1b Agents, live now.
export default async function AgentsLiveRoute({ params }: PageProps<"/[locale]/agents/live">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [nav, t, data] = await Promise.all([
    getTranslations("Nav"),
    getTranslations("Agents"),
    getLive(),
  ]);

  return (
    <>
      <AppHeader parent={{ label: nav("agents"), href: "/agents" }} section={t("tabs.live")} />
      <main className="px-6 pt-10 pb-24">
        {/* Filters read the URL, so a prerendered page shows the skeleton first. */}
        <Suspense fallback={<ListPageSkeleton />}>
          <AgentsLivePage data={data} />
        </Suspense>
      </main>
    </>
  );
}
