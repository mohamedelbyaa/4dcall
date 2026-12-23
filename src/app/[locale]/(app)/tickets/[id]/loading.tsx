import { TicketDetailSkeleton, TicketPageHeader } from "@/features/tickets";

export default function TicketLoading() {
  return (
    <>
      <TicketPageHeader />
      <main className="flex min-h-0 flex-1 flex-col ps-4 pe-6 pt-2 pb-2">
        <TicketDetailSkeleton />
      </main>
    </>
  );
}
