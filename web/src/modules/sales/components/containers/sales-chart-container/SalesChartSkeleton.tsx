import { Skeleton } from "@/components/ui/skeleton";

export function SalesChartSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="grid gap-2">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="aspect-video min-h-[200px] w-full" />
      </div>
      <div className="grid gap-2">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="aspect-video min-h-[200px] w-full" />
      </div>
    </div>
  );
}
