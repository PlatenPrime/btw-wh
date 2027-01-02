export const CHART_SERIES = {
  stock: {
    token: "--chart-1",
    color: "var(--chart-1)",
    fallback: "oklch(0.46 0.11 275)",
  },
  sales: {
    token: "--chart-2",
    color: "var(--chart-2)",
    fallback: "oklch(0.5 0.11 248)",
  },
  price: {
    token: "--chart-4",
    color: "var(--chart-4)",
    fallback: "oklch(0.5 0.09 205)",
  },
  revenue: {
    token: "--chart-5",
    color: "var(--chart-5)",
    fallback: "oklch(0.52 0.11 162)",
  },
} as const;

export const SALES_SERIES = {
  sales: CHART_SERIES.sales,
  revenue: CHART_SERIES.revenue,
} as const;

export const SLICE_SERIES = {
  stock: CHART_SERIES.stock,
  price: CHART_SERIES.price,
} as const;

export const CHART_AXIS_UNIT_LABEL_CLASS = "fill-muted-foreground text-xs";
