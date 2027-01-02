import { Skeleton } from "@/components/ui/skeleton";

export function SalesRangeChartSkeleton() {
  return (
    <Skeleton className="aspect-auto h-[clamp(160px,32vh,260px)] min-h-[160px] w-full sm:h-[clamp(180px,35vh,280px)] sm:min-h-[180px]" />
  );
}
