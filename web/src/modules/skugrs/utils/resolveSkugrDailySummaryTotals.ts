import type {
  SkugrDailySummaryItem,
  SkugrDailySummaryTotals,
} from "@/modules/skugrs/api/types";

export function resolveSkugrDailySummaryTotals(
  data: readonly SkugrDailySummaryItem[],
  totals: SkugrDailySummaryTotals | undefined,
): SkugrDailySummaryTotals {
  if (totals) return totals;

  let sales = 0;
  let revenue = 0;
  for (const row of data) {
    sales += row.sales;
    revenue += row.revenue;
  }

  const first = data[0];
  const last = data[data.length - 1];
  const stockChange = first && last ? last.stock - first.stock : 0;

  return { sales, revenue, stockChange };
}
