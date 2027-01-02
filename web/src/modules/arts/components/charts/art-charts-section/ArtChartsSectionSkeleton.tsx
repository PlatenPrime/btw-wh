import { ChartDateRangeToolbarSkeleton } from "@/components/shared/charts/chart-date-range-toolbar/ChartDateRangeToolbarSkeleton";
import { ChartSection } from "@/components/shared/charts/chart-section/ChartSection";
import { ArtSalesChartSkeleton } from "@/modules/arts/components/charts/art-sales-chart/ArtSalesChartSkeleton";
import { ArtStockChartSkeleton } from "@/modules/arts/components/charts/art-stock-chart/ArtStockChartSkeleton";

export function ArtChartsSectionSkeleton() {
  return (
    <div className="grid gap-4">
      <ChartDateRangeToolbarSkeleton />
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
