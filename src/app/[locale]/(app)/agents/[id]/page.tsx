import { setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { AgentPageHeader, AgentProfile, getAgent } from "@/features/supervisor-quality";
import { QueueDetailSkeleton } from "@/features/voice-telephony";

// 17.3 One agent.
export default async function AgentRoute({ params }: PageProps<"/[locale]/agents/[id]">) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const data = await getAgent(id);

  return (
    <>
      <AgentPageHeader data={data} />
      <main className="px-6 pt-10 pb-24">
        {/* The open tab is in the URL. */}
        <Suspense fallback={<QueueDetailSkeleton />}>
          <AgentProfile data={data} />
        </Suspense>
      </main>
    </>
  );
}
