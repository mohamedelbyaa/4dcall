import { Skeleton } from "@/components/ui/skeleton";

/** Loading state: the final layout in grey blocks (12_states_guide: no spinners on full pages). */
export function AdminHomeSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true">
      <div className="mb-3 flex items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-14 w-72" />
          <Skeleton className="h-3 w-56" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-28 rounded-lg" />
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="grid grid-cols-2 gap-1.5 md:grid-cols-3 xl:grid-cols-5">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-[127px] rounded-3xl" />
          ))}
        </div>
        <Skeleton className="h-[384px] rounded-[40px]" />
        <div className="grid gap-1.5 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-[372px] rounded-[32px]" />
          ))}
        </div>
        <Skeleton className="h-[330px] rounded-[40px]" />
      </div>
    </div>
  );
}
