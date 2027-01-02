import { ChartDateRangeToolbarSkeleton } from "@/components/shared/charts/chart-date-range-toolbar/ChartDateRangeToolbarSkeleton";
import { ChartSection } from "@/components/shared/charts/chart-section/ChartSection";
import { SalesRangeChartSkeleton } from "@/components/shared/charts/sales-range-chart";
import { SliceRangeChartSkeleton } from "@/components/shared/charts/slice-range-chart";
import { Skeleton } from "@/components/ui/skeleton";
import { SkugrPeriodTotalsSkeleton } from "@/modules/skugrs/components/charts/skugr-period-totals";

export function SkugrChartsSectionSkeleton() {
  return (
    <div className="grid gap-3">
      <ChartDateRangeToolbarSkeleton />
      <SkugrPeriodTotalsSkeleton />
      <div className="grid grid-cols-1 items-stretch gap-3 lg:grid-cols-2">
        <ChartSection title="Динаміка залишків">
          <SliceRangeChartSkeleton />
        </ChartSection>
        <ChartSection
          title="Динаміка продаж"
          toolbar={
            <div className="flex flex-wrap items-center gap-2">
              <Skeleton className="h-8 w-28" />
              <Skeleton className="h-8 w-32" />
            </div>
          }
        >
          <SalesRangeChartSkeleton />
        </ChartSection>
      </div>
    </div>
  );
}
