import { Skeleton } from "@/components/ui/skeleton";

export function ChartDateRangeToolbarSkeleton() {
  return (
    <div className="border-border/60 bg-surface-1/90 shadow-elevation-1 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-2">
      <div className="flex flex-wrap items-center gap-2">
        <Skeleton className="h-8 w-[4.75rem]" />
        <Skeleton className="h-8 w-[5.25rem]" />
        <Skeleton className="h-8 w-[5.25rem]" />
      </div>
      <Skeleton className="h-9 w-[220px]" />
    </div>
  );
}
