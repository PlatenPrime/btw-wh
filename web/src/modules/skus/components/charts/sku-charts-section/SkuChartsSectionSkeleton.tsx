import { ChartDateRangeToolbarSkeleton } from "@/components/shared/charts/chart-date-range-toolbar/ChartDateRangeToolbarSkeleton";
import { ChartSection } from "@/components/shared/charts/chart-section/ChartSection";
import { SalesRangeChartSkeleton } from "@/components/shared/charts/sales-range-chart";
import { SliceRangeChartSkeleton } from "@/components/shared/charts/slice-range-chart";
import { Skeleton } from "@/components/ui/skeleton";

export function SkuChartsSectionSkeleton() {
  return (
    <div className="grid gap-3">
      <ChartDateRangeToolbarSkeleton />
      <div className="grid grid-cols-1 items-stretch gap-3 lg:grid-cols-2">
        <ChartSection title="Динаміка залишків та ціни">
          <div className="grid gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-8 w-20" />
            </div>
            <SliceRangeChartSkeleton />
          </div>
        </ChartSection>
        <ChartSection title="Динаміка продаж">
          <div className="grid gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Skeleton className="h-8 w-28" />
              <Skeleton className="h-8 w-32" />
            </div>
            <SalesRangeChartSkeleton />
          </div>
        </ChartSection>
      </div>
    </div>
  );
}
