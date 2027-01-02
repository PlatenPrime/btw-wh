import {
  formatChartDeltaAbsolute,
  formatChartDeltaPercent,
} from "@/lib/chart-format";

export interface SkugrPeriodDelta {
  percentLabel: string | null;
  absoluteLabel: string;
  direction: "up" | "down" | "flat";
}

export function resolveSkugrPeriodDelta(
  current: number,
  previous: number | undefined,
): SkugrPeriodDelta | null {
  if (previous === undefined) return null;

  const diff = current - previous;
  const direction = diff > 0 ? "up" : diff < 0 ? "down" : "flat";

  return {
    percentLabel: formatChartDeltaPercent(current, previous),
    absoluteLabel: formatChartDeltaAbsolute(current, previous),
    direction,
  };
}
