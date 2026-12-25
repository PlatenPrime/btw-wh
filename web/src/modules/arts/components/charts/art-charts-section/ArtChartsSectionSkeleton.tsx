import { ChartSection } from "@/components/shared/charts/chart-section/ChartSection";
import { ArtSalesChartSkeleton } from "@/modules/arts/components/charts/art-sales-chart/ArtSalesChartSkeleton";
import { ArtStockChartSkeleton } from "@/modules/arts/components/charts/art-stock-chart/ArtStockChartSkeleton";
import { Skeleton } from "@/components/ui/skeleton";

export function ArtChartsSectionSkeleton() {
  return (
    <div className="grid gap-4">
      <div className="border-border/60 bg-surface-1/90 shadow-elevation-1 flex flex-wrap items-center justify-center gap-3 rounded-xl border p-2">
        <Skeleton className="h-9 w-full max-w-sm min-w-[220px]" />
      </div>
      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2">
        <ChartSection title="Динаміка залишків" className="h-full">
          <ArtStockChartSkeleton />
        </ChartSection>
        <ChartSection title="Динаміка продаж" className="h-full">
          <ArtSalesChartSkeleton />
        </ChartSection>
      </div>
    </div>
  );
}
