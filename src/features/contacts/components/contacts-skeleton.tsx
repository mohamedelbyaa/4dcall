import { Skeleton } from "@/components/ui/skeleton";

/** Loading state of the list: the final layout in grey blocks. */
export function ContactsSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-10 w-56" />
          <Skeleton className="h-3 w-80" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-10 w-28 rounded-xl" />
          <Skeleton className="h-10 w-28 rounded-xl" />
          <Skeleton className="h-10 w-36 rounded-xl" />
        </div>
      </div>
      <Skeleton className="h-10 w-72 rounded-xl" />
      <div className="rounded-[40px] bg-surface">
        <div className="flex gap-1.5 p-4">
          <Skeleton className="h-10 flex-1 rounded-xl" />
          <Skeleton className="h-10 w-32 rounded-xl" />
          <Skeleton className="h-10 w-36 rounded-xl" />
          <Skeleton className="size-10 rounded-xl" />
        </div>
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} className="flex h-[69px] items-center gap-3 border-t border-line px-6">
            <Skeleton className="size-5 rounded-sm" />
            <Skeleton className="size-9 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-3 w-40" />
              <Skeleton className="h-3 w-56" />
            </div>
            <Skeleton className="h-3 w-44" />
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-24 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Loading state of the profile: thread and customer sidebar. */
export function ContactProfileSkeleton() {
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
