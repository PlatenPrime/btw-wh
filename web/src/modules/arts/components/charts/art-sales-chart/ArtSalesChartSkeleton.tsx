import { ART_CHART_PLOT_CLASS } from "@/modules/arts/components/charts/art-chart-plot-height";
import { ArtMetricCardSkeleton } from "@/modules/arts/components/charts/art-metric-card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

function ArtSalesChartLegendSkeleton() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Skeleton className="h-8 w-28" />
      <Skeleton className="h-8 w-32" />
    </div>
  );
}

export function ArtSalesChartSkeleton() {
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-start gap-3">
        <ArtMetricCardSkeleton valueWidthClassName="w-28" />
        <ArtMetricCardSkeleton valueWidthClassName="w-32" />
      </div>
      <div className="grid gap-3">
        <ArtSalesChartLegendSkeleton />
        <Skeleton className={cn(ART_CHART_PLOT_CLASS)} />
      </div>
    </div>
  );
}
