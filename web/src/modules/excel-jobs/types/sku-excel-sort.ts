export const SKU_EXCEL_SORT_ORDERS = ["asc", "desc"] as const;

export type SkuExcelSortOrder = (typeof SKU_EXCEL_SORT_ORDERS)[number];

export const SKU_SKUGR_SALES_EXCEL_SORT_BY = [
  "sales",
  "revenue",
  "title",
] as const;

export type SkuSkugrSalesExcelSortBy =
  (typeof SKU_SKUGR_SALES_EXCEL_SORT_BY)[number];

export const SKU_SKUGR_STOCK_EXCEL_SORT_BY = ["stock", "title"] as const;

export type SkuSkugrStockExcelSortBy =
  (typeof SKU_SKUGR_STOCK_EXCEL_SORT_BY)[number];

export type SkuExcelSortByValue =
  | "default"
  | SkuSkugrSalesExcelSortBy
  | "stock";

export const SKU_EXCEL_SORT_BY_LABELS: Record<
  Exclude<SkuExcelSortByValue, "default">,
  string
> = {
  sales: "За кількістю продажів (шт)",
  revenue: "За виручкою",
  stock: "За залишком",
  title: "За назвою",
};

export const SKU_EXCEL_SORT_ORDER_LABELS: Record<SkuExcelSortOrder, string> = {
  desc: "Спочатку більші",
  asc: "Спочатку менші",
};

export const DEFAULT_SKU_EXCEL_SORT_ORDER: SkuExcelSortOrder = "desc";
