import type { SkuExcelSortOrder } from "@/modules/excel-jobs/types/sku-excel-sort";
import { DEFAULT_SKU_EXCEL_SORT_ORDER } from "@/modules/excel-jobs/types/sku-excel-sort";

export function buildSkuExcelSortParams(
  sortBy: string,
  sortOrder: SkuExcelSortOrder = DEFAULT_SKU_EXCEL_SORT_ORDER,
): { sortBy: string; sortOrder: SkuExcelSortOrder } | Record<string, never> {
  if (!sortBy || sortBy === "default") return {};
  return { sortBy, sortOrder };
}
