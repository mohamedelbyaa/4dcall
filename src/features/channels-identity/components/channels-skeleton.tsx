import { Skeleton } from "@/components/ui/skeleton";

/** Loading state of both channel pages: the final layout in grey blocks. `hub` = 11.1, else 11.4. */
export function ChannelsSkeleton({ hub = false }: { hub?: boolean }) {
  return (
    <div className="flex flex-col gap-5" aria-busy="true">
      <div className="mb-3 flex items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-14 w-56" />
          <Skeleton className="h-3 w-80" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-32 rounded-lg" />
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
      </div>
      <div className="flex flex-col gap-4">
        {hub && (
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-[127px] rounded-3xl" />
            ))}
          </div>
        )}
        {hub && <Skeleton className="h-[213px] rounded-[32px]" />}
        <Skeleton className={hub ? "h-[357px] rounded-[32px]" : "h-[501px] rounded-[32px]"} />
      </div>
    </div>
  );
}
