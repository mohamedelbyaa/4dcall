import { AgentPageHeader } from "@/features/supervisor-quality";
import { QueueDetailSkeleton } from "@/features/voice-telephony";

export default function AgentLoading() {
  return (
    <>
      <AgentPageHeader />
      <main className="px-6 pt-5 pb-24">
        <QueueDetailSkeleton />
      </main>
    </>
  );
}
