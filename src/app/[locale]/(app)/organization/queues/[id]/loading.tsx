import { QueueDetailSkeleton, QueuePageHeader } from "@/features/voice-telephony";

export default function QueueLoading() {
  return (
    <>
      <QueuePageHeader />
      <main className="px-6 pt-10 pb-24">
        <QueueDetailSkeleton />
      </main>
    </>
  );
}
