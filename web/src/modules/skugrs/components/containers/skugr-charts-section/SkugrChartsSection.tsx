import {
  getChartDateRangeForLastDays,
  getPreviousChartDateRange,
  normalizeChartDateRangeOrder,
} from "@/lib/chart-date-range";
import type {
  SalesRangeChartPoint,
  SliceRangeChartPoint,
} from "@/types/charts-range";
import { useSkugrDailySummaryQuery } from "@/modules/skugrs/api/hooks/queries/useSkugrDailySummaryQuery";
import { SkugrChartsSectionContainerView } from "@/modules/skugrs/components/containers/skugr-charts-section/SkugrChartsSectionContainerView";
import { resolveSkugrDailySummaryTotals } from "@/modules/skugrs/utils/resolveSkugrDailySummaryTotals";
import { resolveSkugrPeriodDelta } from "@/modules/skugrs/utils/resolveSkugrPeriodComparison";
import { useCallback, useMemo, useState } from "react";

interface SkugrChartsSectionProps {
  skugrId: string;
}

export function SkugrChartsSection({ skugrId }: SkugrChartsSectionProps) {
  const [{ dateFrom, dateTo }, setDateRange] = useState(() =>
    getChartDateRangeForLastDays(14),
  );
  const [showSales, setShowSales] = useState(true);
  const [showRevenue, setShowRevenue] = useState(true);

  const onDateRangeChange = useCallback((from: string, to: string) => {
    setDateRange(normalizeChartDateRangeOrder(from, to));
  }, []);

  const previousRange = useMemo(
    () => getPreviousChartDateRange(dateFrom, dateTo),
    [dateFrom, dateTo],
  );

  const { data, isLoading, isFetching, error, refetch } =
    useSkugrDailySummaryQuery({
      skugrId,
      dateFrom,
      dateTo,
    });

  const previousQuery = useSkugrDailySummaryQuery({
    skugrId,
    dateFrom: previousRange.dateFrom,
    dateTo: previousRange.dateTo,
  });

  const rows = data?.data;

  const sliceItems = useMemo((): SliceRangeChartPoint[] => {
    return (rows ?? []).map((row) => ({
      date: row.date,
      stock: row.stock,
      price: 0,
    }));
  }, [rows]);

  const salesItems = useMemo((): SalesRangeChartPoint[] => {
    return (rows ?? []).map((row) => ({
      date: row.date,
      sales: row.sales,
      revenue: row.revenue,
      price: 0,
      isDeliveryDay: false,
    }));
  }, [rows]);

  const totals = useMemo(
    () => resolveSkugrDailySummaryTotals(rows ?? [], data?.totals),
    [rows, data?.totals],
  );

  const previousRows = previousQuery.data?.data;
  const previousTotals = useMemo(() => {
    if (!previousRows?.length) return undefined;
    return resolveSkugrDailySummaryTotals(
      previousRows,
      previousQuery.data?.totals,
    );
  }, [previousRows, previousQuery.data?.totals]);

  const currentStock = rows?.length ? (rows[rows.length - 1]?.stock ?? 0) : 0;
  const stockSeries = useMemo(
    () => (rows ?? []).map((row) => row.stock),
    [rows],
  );
  const salesSeries = useMemo(
    () => (rows ?? []).map((row) => row.sales),
    [rows],
  );
  const revenueSeries = useMemo(
    () => (rows ?? []).map((row) => row.revenue),
    [rows],
  );

  const salesDelta = resolveSkugrPeriodDelta(
    totals.sales,
    previousTotals?.sales,
  );
  const revenueDelta = resolveSkugrPeriodDelta(
    totals.revenue,
    previousTotals?.revenue,
  );

  const toolbar = {
    dateFrom,
    dateTo,
    onDateRangeChange,
  } as const;

  if (isLoading && !data) {
    return <SkugrChartsSectionContainerView {...toolbar} phase="loading" />;
  }

  if (error && !data) {
    return (
      <SkugrChartsSectionContainerView
        {...toolbar}
        phase="error"
        error={error}
        onRetry={() => void refetch()}
      />
    );
  }

  if (!sliceItems.length) {
    return <SkugrChartsSectionContainerView {...toolbar} phase="empty" />;
  }

  const showSalesChart = showSales || showRevenue;

  return (
    <SkugrChartsSectionContainerView
      {...toolbar}
      phase="ready"
      sliceItems={sliceItems}
      salesItems={salesItems}
      currentStock={currentStock}
      stockChange={totals.stockChange}
      sales={totals.sales}
      revenue={totals.revenue}
      stockSeries={stockSeries}
      salesSeries={salesSeries}
      revenueSeries={revenueSeries}
      salesDelta={salesDelta}
      revenueDelta={revenueDelta}
      showSales={showSales}
      onShowSalesChange={setShowSales}
      showRevenue={showRevenue}
      onShowRevenueChange={setShowRevenue}
      showSalesChart={showSalesChart}
      isFetching={isFetching}
      isLoading={isLoading}
    />
  );
}
