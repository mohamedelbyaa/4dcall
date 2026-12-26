import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { AgentsPage, getAgents } from "@/features/supervisor-quality";
import { ListPageSkeleton } from "@/features/voice-telephony";

// 17.1 Agents.
export default async function AgentsRoute({ params }: PageProps<"/[locale]/agents">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [nav, data] = await Promise.all([getTranslations("Nav"), getAgents()]);

  return (
    <>
      <AppHeader section={nav("agents")} />
      <main className="px-6 pt-10 pb-24">
        {/* Filters read the URL, so a prerendered page shows the skeleton first. */}
        <Suspense fallback={<ListPageSkeleton />}>
          <AgentsPage data={data} />
        </Suspense>
      </main>
    </>
  );
}
