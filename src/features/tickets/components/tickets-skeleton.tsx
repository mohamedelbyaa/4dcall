import { Skeleton } from "@/components/ui/skeleton";

/** Loading state of the list: the final layout in grey blocks. */
export function TicketsSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true">
      <div className="mb-3 flex items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-14 w-56" />
          <Skeleton className="h-3 w-80" />
        </div>
        <Skeleton className="h-10 w-36 rounded-xl" />
      </div>
      <Skeleton className="h-[640px] rounded-[32px]" />
    </div>
  );
}

/** Loading state of one ticket: the conversation and the ticket's sidebar. */
export function TicketDetailSkeleton() {
  return (
    <div
      aria-busy="true"
      className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_334px] grid-rows-[minmax(0,1fr)] gap-1.5"
    >
      <Skeleton className="rounded-[20px]" />
      <Skeleton className="rounded-[20px]" />
    </div>
  );
}
