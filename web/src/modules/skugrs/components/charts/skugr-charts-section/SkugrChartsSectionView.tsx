import { ChartDateRangeToolbar } from "@/components/shared/charts/chart-date-range-toolbar/ChartDateRangeToolbar";
import { ChartSection } from "@/components/shared/charts/chart-section/ChartSection";
import { ChartSeriesChip } from "@/components/shared/charts/chart-series-chip/ChartSeriesChip";
import { SALES_SERIES } from "@/components/shared/charts/sales-series";
import { SalesRangeChartView } from "@/components/shared/charts/sales-range-chart";
import { SliceRangeChartView } from "@/components/shared/charts/slice-range-chart";
import { DataRefetchOverlay } from "@/components/shared/feedback/data-refetch-overlay/DataRefetchOverlay";
import { ErrorDisplay } from "@/components/shared/errors";
import { LoadingNoData } from "@/components/shared/feedback/loading-states";
import type {
  SalesRangeChartPoint,
  SliceRangeChartPoint,
} from "@/types/charts-range";
import { SkugrChartsSectionSkeleton } from "@/modules/skugrs/components/charts/skugr-charts-section/SkugrChartsSectionSkeleton";
import { SkugrPeriodTotalsView } from "@/modules/skugrs/components/charts/skugr-period-totals";
import type { SkugrPeriodDelta } from "@/modules/skugrs/utils/resolveSkugrPeriodComparison";

type SkugrChartsSectionViewToolbarProps = {
  dateFrom: string;
  dateTo: string;
  onDateRangeChange: (from: string, to: string) => void;
};

type SkugrChartsSectionViewProps =
  | (SkugrChartsSectionViewToolbarProps & { phase: "loading" })
  | (SkugrChartsSectionViewToolbarProps & {
      phase: "error";
      error: unknown;
      onRetry: () => void;
    })
  | (SkugrChartsSectionViewToolbarProps & { phase: "empty" })
  | (SkugrChartsSectionViewToolbarProps & {
      phase: "ready";
      sliceItems: SliceRangeChartPoint[];
      salesItems: SalesRangeChartPoint[];
      currentStock: number;
      stockChange: number;
      sales: number;
      revenue: number;
      stockSeries: readonly number[];
      salesSeries: readonly number[];
      revenueSeries: readonly number[];
      salesDelta: SkugrPeriodDelta | null;
      revenueDelta: SkugrPeriodDelta | null;
      showSales: boolean;
      onShowSalesChange: (value: boolean) => void;
      showRevenue: boolean;
      onShowRevenueChange: (value: boolean) => void;
      showSalesChart: boolean;
      isFetching: boolean;
      isLoading: boolean;
    });

export function SkugrChartsSectionView(props: SkugrChartsSectionViewProps) {
  const { dateFrom, dateTo, onDateRangeChange } = props;

  if (props.phase === "loading") {
    return <SkugrChartsSectionSkeleton />;
  }

  return (
    <div className="grid gap-3">
      <ChartDateRangeToolbar
        idPrefix="skugr-charts"
        dateFrom={dateFrom}
        dateTo={dateTo}
        onDateRangeChange={onDateRangeChange}
      />
      {props.phase === "error" ? (
        <ErrorDisplay
          error={props.error}
          title="Помилка завантаження даних для графіків"
          description="Не вдалося завантажити денні підсумки групи"
          onRetry={props.onRetry}
          variant="compact"
        />
      ) : null}
      {props.phase === "empty" ? (
        <LoadingNoData description="Немає даних для графіків за обраний період" />
      ) : null}
      {props.phase === "ready" ? (
        <DataRefetchOverlay
          isFetching={props.isFetching}
          isLoading={props.isLoading}
        >
          <div className="grid gap-3">
            <SkugrPeriodTotalsView
              currentStock={props.currentStock}
              stockChange={props.stockChange}
              sales={props.sales}
              revenue={props.revenue}
              stockSeries={props.stockSeries}
              salesSeries={props.salesSeries}
              revenueSeries={props.revenueSeries}
              salesDelta={props.salesDelta}
              revenueDelta={props.revenueDelta}
            />
            <div className="grid grid-cols-1 items-stretch gap-3 lg:grid-cols-2">
              <ChartSection title="Динаміка залишків">
                <SliceRangeChartView
                  data={props.sliceItems}
                  showStock
                  showPrice={false}
                />
              </ChartSection>
              <ChartSection
                title="Динаміка продаж"
                toolbar={
                  <div className="flex flex-wrap items-center gap-2">
                    <ChartSeriesChip
                      pressed={props.showSales}
                      onPressedChange={props.onShowSalesChange}
                      color={SALES_SERIES.sales.color}
                    >
                      Продажі (шт)
                    </ChartSeriesChip>
                    <ChartSeriesChip
                      pressed={props.showRevenue}
                      onPressedChange={props.onShowRevenueChange}
                      color={SALES_SERIES.revenue.color}
                    >
                      Виручка (грн)
                    </ChartSeriesChip>
                  </div>
                }
              >
                {props.showSalesChart ? (
                  <SalesRangeChartView
                    data={props.salesItems}
                    showSales={props.showSales}
                    showRevenue={props.showRevenue}
                  />
                ) : (
                  <div className="text-muted-foreground rounded-md border border-dashed p-4 text-center text-sm">
                    Увімкніть хоча б одну серію: Продажі або Виручка.
                  </div>
                )}
              </ChartSection>
            </div>
          </div>
        </DataRefetchOverlay>
      ) : null}
    </div>
  );
}
