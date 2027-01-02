import { ChartTooltipMetric } from "@/components/shared/charts/chart-tooltip-metric/ChartTooltipMetric";
import {
  CHART_AXIS_UNIT_LABEL_CLASS,
  SLICE_SERIES,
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
  getNiceChartDomain,
  readChartCssColor,
} from "@/lib/chart-format";
import type { SliceRangeChartPoint } from "@/types/charts-range";
import { format, parseISO } from "date-fns";
import { useId, useLayoutEffect, useMemo, useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
} from "recharts";

const chartConfig = {
  stock: {
    label: "Залишок",
    color: SLICE_SERIES.stock.color,
  },
  price: {
    label: "Ціна",
    color: SLICE_SERIES.price.color,
  },
} satisfies ChartConfig;

export interface SliceRangeChartViewProps {
  data: SliceRangeChartPoint[];
  showStock?: boolean;
  showPrice?: boolean;
}

function formatDateTick(value: string): string {
  try {
    return format(parseISO(value), "dd.MM");
  } catch {
    return value;
  }
}

function getChartColors(): { stock: string; price: string } {
  return {
    stock: readChartCssColor(
      SLICE_SERIES.stock.token,
      SLICE_SERIES.stock.fallback,
    ),
    price: readChartCssColor(
      SLICE_SERIES.price.token,
      SLICE_SERIES.price.fallback,
    ),
  };
}

export function SliceRangeChartView({
  data,
  showStock = true,
  showPrice = true,
}: SliceRangeChartViewProps) {
  const [colors, setColors] = useState(getChartColors);
  const gradientId = `slice-stock-${useId().replace(/:/g, "")}`;

  useLayoutEffect(() => {
    setColors(getChartColors());
  }, []);

  const stockDomain = useMemo(
    () => getNiceChartDomain(data.map((point) => point.stock)),
    [data],
  );
  const priceDomain = useMemo(
    () => getNiceChartDomain(data.map((point) => point.price)),
    [data],
  );

  if (!data.length) {
    return null;
  }

  const hasStock = showStock;
  const hasPrice = showPrice;
  const hasAny = hasStock || hasPrice;

  if (!hasAny) {
    return null;
  }

  const dualAxis = hasStock && hasPrice;
  const leftUnit = hasStock ? "шт" : "грн";
  const leftDomain = hasStock ? stockDomain : priceDomain;

  return (
    <ChartContainer
      config={chartConfig}
      className="slice-range-chart aspect-auto h-[clamp(160px,32vh,260px)] min-h-[160px] w-full max-w-full sm:h-[clamp(180px,35vh,280px)] sm:min-h-[180px] [&_.recharts-wrapper]:!block [&_.recharts-wrapper]:h-full"
    >
      <ComposedChart
        data={data}
        margin={{ top: 26, right: dualAxis ? 16 : 8, bottom: 8, left: 8 }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={colors.stock} stopOpacity={0.28} />
            <stop offset="100%" stopColor={colors.stock} stopOpacity={0.02} />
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
          width={64}
          domain={leftDomain}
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
            width={56}
            domain={priceDomain}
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
                  | SliceRangeChartPoint
                  | undefined;
                return point ? format(parseISO(point.date), "dd.MM.yyyy") : "";
              }}
              formatter={(value, name) => {
                const numeric =
                  typeof value === "number" ? value : Number(value);
                const isStock = name === "stock";
                return (
                  <ChartTooltipMetric
                    label={isStock ? "Залишок" : "Ціна"}
                    value={`${formatChartMetric(numeric)} ${isStock ? "шт" : "грн"}`}
                    color={isStock ? colors.stock : colors.price}
                  />
                );
              }}
            />
          }
        />
        {hasStock ? (
          <Area
            yAxisId="left"
            type="monotone"
            dataKey="stock"
            stroke={colors.stock}
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            dot={false}
          />
        ) : null}
        {hasPrice ? (
          <Line
            yAxisId={dualAxis ? "right" : "left"}
            type="monotone"
            dataKey="price"
            stroke={colors.price}
            strokeWidth={2}
            dot={false}
          />
        ) : null}
      </ComposedChart>
    </ChartContainer>
  );
}
