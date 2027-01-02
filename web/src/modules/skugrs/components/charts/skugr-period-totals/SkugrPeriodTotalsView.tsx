import {
  CHART_SERIES,
  SALES_SERIES,
} from "@/components/shared/charts/sales-series";
import { Card } from "@/components/ui/card";
import { formatChartMetric } from "@/lib/chart-format";
import { typography } from "@/lib/typography";
import { cn } from "@/lib/utils";
import { SkugrSparklineView } from "@/modules/skugrs/components/charts/skugr-sparkline";
import type { SkugrPeriodDelta } from "@/modules/skugrs/utils/resolveSkugrPeriodComparison";
import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import type { ReactNode } from "react";

export interface SkugrPeriodTotalsViewProps {
  currentStock: number;
  stockChange: number;
  sales: number;
  revenue: number;
  stockSeries: readonly number[];
  salesSeries: readonly number[];
  revenueSeries: readonly number[];
  salesDelta: SkugrPeriodDelta | null;
  revenueDelta: SkugrPeriodDelta | null;
}

function StockChangeIcon({ value }: { value: number }) {
  if (value > 0) {
    return <ArrowUp className="text-muted-foreground size-4" aria-hidden />;
  }
  if (value < 0) {
    return <ArrowDown className="text-muted-foreground size-4" aria-hidden />;
  }
  return <Minus className="text-muted-foreground size-4" aria-hidden />;
}

function DeltaCaption({ delta }: { delta: SkugrPeriodDelta | null }) {
  if (!delta) return null;

  const label = delta.percentLabel ?? delta.absoluteLabel;

  return (
    <span className={cn(typography.caption, "tabular-nums")}>
      {label} до попереднього періоду
    </span>
  );
}

function TotalPlaque({
  label,
  value,
  unit,
  hint,
  icon,
  sparkline,
}: {
  label: string;
  value: string;
  unit: string;
  hint?: ReactNode;
  icon?: ReactNode;
  sparkline?: ReactNode;
}) {
  return (
    <Card variant="compact" className="min-w-0">
      <div className="grid gap-2">
        <span className={typography.caption}>{label}</span>
        <div className="flex min-w-0 items-baseline gap-1.5">
          {icon}
          <p className="min-w-0 truncate">
            <span className={typography.metricHero}>{value}</span>
            <span className={cn(typography.caption, "ml-1.5")}>{unit}</span>
          </p>
        </div>
        {hint}
        {sparkline}
      </div>
    </Card>
  );
}

export function SkugrPeriodTotalsView({
  currentStock,
  stockChange,
  sales,
  revenue,
  stockSeries,
  salesSeries,
  revenueSeries,
  salesDelta,
  revenueDelta,
}: SkugrPeriodTotalsViewProps) {
  const stockPrefix = stockChange > 0 ? "+" : "";

  return (
    <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
      <TotalPlaque
        label="Залишок"
        value={formatChartMetric(currentStock, "integer")}
        unit="шт"
        hint={<span className={typography.caption}>на кінець періоду</span>}
        sparkline={
          <SkugrSparklineView
            values={stockSeries}
            colorToken={CHART_SERIES.stock.token}
            fallbackColor={CHART_SERIES.stock.fallback}
          />
        }
      />
      <TotalPlaque
        label="Зміна залишку"
        value={`${stockPrefix}${formatChartMetric(stockChange, "integer")}`}
        unit="шт"
        hint={<span className={typography.caption}>за період</span>}
        icon={<StockChangeIcon value={stockChange} />}
      />
      <TotalPlaque
        label="Продажі за період"
        value={formatChartMetric(sales, "integer")}
        unit="шт"
        hint={<DeltaCaption delta={salesDelta} />}
        sparkline={
          <SkugrSparklineView
            values={salesSeries}
            colorToken={SALES_SERIES.sales.token}
            fallbackColor={SALES_SERIES.sales.fallback}
          />
        }
      />
      <TotalPlaque
        label="Виручка за період"
        value={formatChartMetric(revenue)}
        unit="грн"
        hint={<DeltaCaption delta={revenueDelta} />}
        sparkline={
          <SkugrSparklineView
            values={revenueSeries}
            colorToken={SALES_SERIES.revenue.token}
            fallbackColor={SALES_SERIES.revenue.fallback}
          />
        }
      />
    </div>
  );
}
