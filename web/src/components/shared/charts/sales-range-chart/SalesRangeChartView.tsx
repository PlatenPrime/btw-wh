import { ChartTooltipMetric } from "@/components/shared/charts/chart-tooltip-metric/ChartTooltipMetric";
import {
  CHART_AXIS_UNIT_LABEL_CLASS,
  SALES_SERIES,
} from "@/components/shared/charts/sales-series";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  formatChartAxisNumber,
  formatChartMetric,
  readChartCssColor,
} from "@/lib/chart-format";
import type { SalesRangeChartPoint } from "@/types/charts-range";
import { format, parseISO } from "date-fns";
import { useId, useLayoutEffect, useState } from "react";
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  XAxis,
  YAxis,
} from "recharts";

const chartConfig = {
  sales: {
    label: "Продажі",
    color: SALES_SERIES.sales.color,
  },
  revenue: {
    label: "Виручка",
    color: SALES_SERIES.revenue.color,
  },
} satisfies ChartConfig;

export interface SalesRangeChartViewProps {
  data: SalesRangeChartPoint[];
  showSales?: boolean;
  showRevenue?: boolean;
}

function formatDateTick(value: string): string {
  try {
    return format(parseISO(value), "dd.MM");
  } catch {
    return value;
  }
}

function getChartColors(): { sales: string; revenue: string } {
  return {
    sales: readChartCssColor(
      SALES_SERIES.sales.token,
      SALES_SERIES.sales.fallback,
    ),
    revenue: readChartCssColor(
      SALES_SERIES.revenue.token,
      SALES_SERIES.revenue.fallback,
    ),
  };
}

export function SalesRangeChartView({
  data,
  showSales = true,
  showRevenue = true,
}: SalesRangeChartViewProps) {
  const [colors, setColors] = useState(getChartColors);
  const reactId = useId().replace(/:/g, "");
  const revenueGradientId = `sales-revenue-${reactId}`;
  const salesGradientId = `sales-bars-${reactId}`;

  useLayoutEffect(() => {
    setColors(getChartColors());
  }, []);

  if (!data.length) {
    return null;
  }

  const hasSales = showSales;
  const hasRevenue = showRevenue;
  const hasAny = hasSales || hasRevenue;

  if (!hasAny) {
    return null;
  }

  const dualAxis = hasSales && hasRevenue;
  const leftUnit = hasSales ? "шт" : "грн";

  return (
    <ChartContainer
      config={chartConfig}
      className="sales-range-chart aspect-auto h-[clamp(160px,32vh,260px)] min-h-[160px] w-full max-w-full sm:h-[clamp(180px,35vh,280px)] sm:min-h-[180px] [&_.recharts-wrapper]:!block [&_.recharts-wrapper]:h-full"
    >
      <ComposedChart
        data={data}
        margin={{ top: 26, right: dualAxis ? 16 : 8, bottom: 8, left: 8 }}
      >
        <defs>
          <linearGradient id={revenueGradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={colors.revenue} stopOpacity={0.28} />
            <stop offset="100%" stopColor={colors.revenue} stopOpacity={0.02} />
          </linearGradient>
          <linearGradient id={salesGradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={colors.sales} stopOpacity={0.92} />
            <stop offset="100%" stopColor={colors.sales} stopOpacity={0.45} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="date"
          tickFormatter={formatDateTick}
          tickLine={false}
          axisLine={false}
          minTickGap={16}
        />
        <YAxis
          yAxisId="left"
          orientation="left"
          tickLine={false}
          axisLine={false}
          width={58}
          domain={[0, "auto"]}
          tickFormatter={formatChartAxisNumber}
          label={{
            value: leftUnit,
            position: "top",
            offset: 10,
            className: CHART_AXIS_UNIT_LABEL_CLASS,
          }}
        />
        {dualAxis ? (
          <YAxis
            yAxisId="right"
            orientation="right"
            tickLine={false}
            axisLine={false}
            width={58}
            domain={[0, "auto"]}
            tickFormatter={formatChartAxisNumber}
            label={{
              value: "грн",
              position: "top",
              offset: 10,
              className: CHART_AXIS_UNIT_LABEL_CLASS,
            }}
          />
        ) : null}
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(_, payload) => {
                const point = payload?.[0]?.payload as
                  | SalesRangeChartPoint
                  | undefined;
                if (!point) return "";
                const dateStr = format(parseISO(point.date), "dd.MM.yyyy");
                return point.isDeliveryDay
                  ? `${dateStr} • День поставки`
                  : dateStr;
              }}
              formatter={(value, name) => {
                const numeric =
                  typeof value === "number" ? value : Number(value);
                const isSales = name === "sales";
                return (
                  <ChartTooltipMetric
                    label={isSales ? "Продажі" : "Виручка"}
                    value={`${formatChartMetric(numeric)} ${isSales ? "шт" : "грн"}`}
                    color={isSales ? colors.sales : colors.revenue}
                  />
                );
              }}
            />
          }
        />
        {hasRevenue ? (
          <Area
            yAxisId={dualAxis ? "right" : "left"}
            type="monotone"
            dataKey="revenue"
            stroke={colors.revenue}
            strokeWidth={2}
            fill={`url(#${revenueGradientId})`}
            dot={false}
          />
        ) : null}
        {hasSales ? (
          <Bar
            yAxisId="left"
            dataKey="sales"
            fill={`url(#${salesGradientId})`}
            radius={[3, 3, 0, 0]}
            maxBarSize={28}
          />
        ) : null}
      </ComposedChart>
    </ChartContainer>
  );
}
