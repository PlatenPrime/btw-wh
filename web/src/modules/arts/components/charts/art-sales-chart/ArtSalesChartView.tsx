import { DataRefetchOverlay } from "@/components/shared/feedback/data-refetch-overlay/DataRefetchOverlay";
import { ChartSeriesChip } from "@/components/shared/charts/chart-series-chip/ChartSeriesChip";
import { SALES_SERIES } from "@/components/shared/charts/sales-series";
import { SalesRangeChartView } from "@/components/shared/charts/sales-range-chart";
import { ART_CHART_PLOT_CLASS } from "@/modules/arts/components/charts/art-chart-plot-height";
import type { SalesRangeChartPoint } from "@/types/charts-range";
import { cn } from "@/lib/utils";

export interface ArtSalesChartViewProps {
  items: SalesRangeChartPoint[];
  showSales: boolean;
  showRevenue: boolean;
  onShowSalesChange: (value: boolean) => void;
  onShowRevenueChange: (value: boolean) => void;
  isFetching: boolean;
  isLoading: boolean;
}

export function ArtSalesChartView({
  items,
  showSales,
  showRevenue,
  onShowSalesChange,
  onShowRevenueChange,
  isFetching,
  isLoading,
}: ArtSalesChartViewProps) {
  const showChart = showSales || showRevenue;

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <ChartSeriesChip
          pressed={showSales}
          onPressedChange={onShowSalesChange}
          color={SALES_SERIES.sales.color}
        >
          Продажі (шт)
        </ChartSeriesChip>
        <ChartSeriesChip
          pressed={showRevenue}
          onPressedChange={onShowRevenueChange}
          color={SALES_SERIES.revenue.color}
        >
          Виручка (грн)
        </ChartSeriesChip>
      </div>
      <DataRefetchOverlay isFetching={isFetching} isLoading={isLoading}>
        {showChart ? (
          <SalesRangeChartView
            data={items}
            showSales={showSales}
            showRevenue={showRevenue}
          />
        ) : (
          <div
            className={cn(
              ART_CHART_PLOT_CLASS,
              "text-muted-foreground flex items-center justify-center rounded-md border border-dashed p-4 text-center text-sm",
            )}
          >
            Увімкніть хоча б одну серію: Продажі або Виручка.
          </div>
        )}
      </DataRefetchOverlay>
    </div>
  );
}
