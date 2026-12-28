import { DetailPanelCard } from "@/components/shared/cards";
import { MetricChipSkeleton } from "@/components/shared/elements";
import { Skeleton } from "@/components/ui/skeleton";

function StatusMetricSectionSkeleton({ chipCount }: { chipCount: number }) {
  return (
    <div className="grid gap-2">
      <Skeleton className="h-3 w-16" />
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: chipCount }).map((_, i) => (
          <MetricChipSkeleton key={i} className="w-full" />
        ))}
      </div>
    </div>
  );
}

export function SkuSliceDayStatusSkeleton() {
  return (
    <DetailPanelCard className="gap-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <Skeleton className="h-5 w-56" />
        <Skeleton className="h-3 w-40" />
      </div>
      <div className="grid gap-1.5">
        <div className="flex items-baseline justify-between gap-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Skeleton className="h-2 w-full rounded-full" />
      </div>
      <StatusMetricSectionSkeleton chipCount={2} />
      <StatusMetricSectionSkeleton chipCount={3} />
      <StatusMetricSectionSkeleton chipCount={1} />
    </DetailPanelCard>
  );
}
