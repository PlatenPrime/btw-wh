import { SLICE_SERIES } from "@/components/shared/charts/sales-series";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { ArtStockChartDay } from "@/modules/arts/api/types/art-reports";
import { ART_CHART_PLOT_CLASS } from "@/modules/arts/components/charts/art-chart-plot-height";
import { formatChartAxisNumber, readChartCssColor } from "@/lib/chart-format";
import { cn } from "@/lib/utils";
import { format, parseISO } from "date-fns";
import { useLayoutEffect, useState } from "react";
import { CartesianGrid, ComposedChart, Line, XAxis, YAxis } from "recharts";

const chartConfig = {
  quantity: {
    label: "Залишок ",
    color: SLICE_SERIES.stock.color,
  },
} satisfies ChartConfig;

export interface ArtStockChartViewProps {
  data: ArtStockChartDay[];
}

function formatDateTick(value: string): string {
  try {
    return format(parseISO(value), "dd.MM");
  } catch {
    return value;
  }
}

function getChartColor(): string {
  return readChartCssColor(
    SLICE_SERIES.stock.token,
    SLICE_SERIES.stock.fallback,
  );
}

export function ArtStockChartView({ data }: ArtStockChartViewProps) {
  const [color, setColor] = useState(getChartColor);

  useLayoutEffect(() => {
    setColor(getChartColor());
  }, []);

  if (!data.length) {
    return null;
  }

  return (
    <div className={cn(ART_CHART_PLOT_CLASS)}>
      <ChartContainer
        config={chartConfig}
        className="art-stock-chart !aspect-auto h-full min-h-0"
      >
        <ComposedChart
          data={data}
          margin={{ top: 8, right: 8, bottom: 8, left: 8 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={formatDateTick}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tickFormatter={formatChartAxisNumber}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                labelFormatter={(_, payload) => {
                  const p = payload?.[0]?.payload as
                    | ArtStockChartDay
                    | undefined;
                  return p ? format(parseISO(p.date), "dd.MM.yyyy") : "";
                }}
                formatter={(value) => [
                  chartConfig.quantity.label,
                  `${value} шт`,
                ]}
              />
            }
          />
          <Line
            type="monotone"
            dataKey="quantity"
            stroke={color}
            strokeWidth={2}
            dot={false}
          />
        </ComposedChart>
      </ChartContainer>
    </div>
  );
}
