import { Skeleton } from "@/components/ui/skeleton";

/** Loading state of the Phone numbers and Queues pages: the final layout in grey blocks. */
export function ListPageSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true">
      <SkeletonHeader />
      <SkeletonStats />
      <Skeleton className="h-[520px] rounded-[32px]" />
    </div>
  );
}

/** Loading state of one queue. */
export function QueueDetailSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true">
      <SkeletonHeader />
      <SkeletonStats />
      <div className="grid gap-4 xl:grid-cols-[3fr_2fr]">
        <Skeleton className="h-[520px] rounded-[32px]" />
        <Skeleton className="h-[520px] rounded-[32px]" />
      </div>
    </div>
  );
}

function SkeletonHeader() {
  return (
    <div className="mb-3 flex items-center justify-between gap-4">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-14 w-56" />
        <Skeleton className="h-3 w-80" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-10 w-32 rounded-xl" />
        <Skeleton className="h-10 w-32 rounded-xl" />
      </div>
    </div>
  );
}

function SkeletonStats() {
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
      {Array.from({ length: 5 }, (_, i) => (
        <Skeleton key={i} className="h-[127px] rounded-3xl" />
      ))}
    </div>
  );
}

/** Loading state of the call-flow editor: nodes, canvas and settings. */
export function FlowEditorSkeleton() {
  return (
    <div
      className="flex h-[calc(100dvh-var(--header-height)-1rem)] flex-col gap-3"
      aria-busy="true"
    >
      <div className="flex justify-between gap-4">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-10 w-80 rounded-xl" />
      </div>
      <div className="flex min-h-0 flex-1 flex-col items-center gap-14 rounded-3xl border border-line bg-surface pt-6">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-[62px] w-[248px] rounded-[18px]" />
        ))}
      </div>
    </div>
  );
}
