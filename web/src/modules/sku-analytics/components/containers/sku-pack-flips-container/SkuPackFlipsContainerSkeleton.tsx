import { MetricChipSkeleton } from "@/components/shared/elements";
import { SurfaceSection } from "@/components/shared/layout";
import { Skeleton } from "@/components/ui/skeleton";
import { SkuPackFlipsTableSkeleton } from "@/modules/sku-analytics/components/tables/sku-pack-flips-table";

export function SkuPackFlipsContainerSkeleton() {
  return (
    <div className="grid gap-4">
      <div className="grid gap-2 sm:grid-cols-3">
        <MetricChipSkeleton />
        <MetricChipSkeleton />
        <MetricChipSkeleton />
      </div>
      <SurfaceSection className="grid gap-3 p-0">
        <div className="flex items-baseline gap-2 px-3 pt-3">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-3 w-6" />
        </div>
        <SkuPackFlipsTableSkeleton />
      </SurfaceSection>
    </div>
  );
}
