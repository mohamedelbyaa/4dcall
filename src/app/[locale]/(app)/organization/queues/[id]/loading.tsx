import { QueueDetailSkeleton, QueuePageHeader } from "@/features/voice-telephony";

export default function QueueLoading() {
  return (
    <>
      <QueuePageHeader />
      <main className="px-6 pt-5 pb-24">
        <QueueDetailSkeleton />
      </main>
    </>
  );
}
