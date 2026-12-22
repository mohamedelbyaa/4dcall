import { Skeleton } from "@/components/ui/skeleton";

/** Loading state of both channel pages: the final layout in grey blocks. */
export function ChannelsSkeleton({ stats = false }: { stats?: boolean }) {
  return (
    <div className="flex flex-col gap-7" aria-busy="true">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-10 w-56" />
          <Skeleton className="h-3 w-80" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-32 rounded-lg" />
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
      </div>
      <div className="flex flex-col gap-4">
        {stats && (
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-[127px] rounded-3xl" />
            ))}
          </div>
        )}
        <Skeleton className="h-[213px] rounded-[32px]" />
        <Skeleton className="h-[357px] rounded-[32px]" />
      </div>
    </div>
  );
}
