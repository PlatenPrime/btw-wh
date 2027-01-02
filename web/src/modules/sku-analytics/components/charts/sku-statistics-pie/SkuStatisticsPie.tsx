import { getPieChartColor } from "@/components/shared/charts/pie-chart-colors";
import { SurfaceSection } from "@/components/shared/layout";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import type {
  SkuPieShareRow,
  SkuStatisticsMetric,
} from "@/modules/sku-analytics/types";
import { Cell, Pie, PieChart, Tooltip } from "recharts";

interface SkuStatisticsPieProps {
  rows: SkuPieShareRow[];
  metric: SkuStatisticsMetric;
}

const chartConfig = {
  value: { label: "Значення", color: "var(--chart-1)" },
} satisfies ChartConfig;

const currencyFormat = new Intl.NumberFormat("uk-UA", {
  maximumFractionDigits: 0,
});

const unitsFormat = new Intl.NumberFormat("uk-UA", {
  maximumFractionDigits: 0,
});

const percentFormat = new Intl.NumberFormat("uk-UA", {
  maximumFractionDigits: 2,
});

export function SkuStatisticsPie({ rows, metric }: SkuStatisticsPieProps) {
  const chartData = rows
    .map((item) => ({
      name: item.title,
      share: item.share,
      value: metric === "salesUah" ? item.salesUah : item.salesPcs,
    }))
    .filter((item) => item.value > 0);

  if (chartData.length === 0) {
    return (
      <SurfaceSection className="py-3">
        <p className="text-muted-foreground text-center text-sm">
          Немає ненульових продажів для діаграми; див. таблицю нижче.
        </p>
      </SurfaceSection>
    );
  }

  return (
    <SurfaceSection className="grid gap-3">
      <ChartContainer
        config={chartConfig}
        className="aspect-auto h-[320px] w-full max-w-full"
      >
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={110}
            innerRadius={45}
            paddingAngle={2}
          >
            {chartData.map((item, index) => (
              <Cell
                key={`${item.name}-${metric}`}
                fill={getPieChartColor(index)}
              />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number) => {
              if (metric === "salesUah")
                return `${currencyFormat.format(value)} грн`;
              return `${unitsFormat.format(value)} шт`;
            }}
            labelFormatter={(label: string, payload) => {
              const share = payload?.[0]?.payload?.share as number | undefined;
              if (share === undefined) return label;
              return `${label} (${percentFormat.format(share)}%)`;
            }}
          />
        </PieChart>
      </ChartContainer>
    </SurfaceSection>
  );
}
