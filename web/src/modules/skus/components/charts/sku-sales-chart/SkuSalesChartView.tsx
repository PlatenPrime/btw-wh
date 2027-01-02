import { DataRefetchOverlay } from "@/components/shared/feedback/data-refetch-overlay/DataRefetchOverlay";
import { ChartSeriesChip } from "@/components/shared/charts/chart-series-chip/ChartSeriesChip";
import { SALES_SERIES } from "@/components/shared/charts/sales-series";
import { SalesRangeChartView } from "@/components/shared/charts/sales-range-chart";
import type { SalesRangeChartPoint } from "@/types/charts-range";

export interface SkuSalesChartViewProps {
  items: SalesRangeChartPoint[];
  showSales: boolean;
  showRevenue: boolean;
  onShowSalesChange: (value: boolean) => void;
  onShowRevenueChange: (value: boolean) => void;
  isFetching: boolean;
  isLoading: boolean;
}

export function SkuSalesChartView({
  items,
  showSales,
  showRevenue,
  onShowSalesChange,
  onShowRevenueChange,
  isFetching,
  isLoading,
}: SkuSalesChartViewProps) {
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
          <div className="text-muted-foreground rounded-md border border-dashed p-4 text-center text-sm">
            Увімкніть хоча б одну серію: Продажі або Виручка.
          </div>
        )}
      </DataRefetchOverlay>
    </div>
  );
}
