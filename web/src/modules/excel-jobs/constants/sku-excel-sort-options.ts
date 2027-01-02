import {
  SKU_EXCEL_SORT_BY_LABELS,
  SKU_SKUGR_SALES_EXCEL_SORT_BY,
  SKU_SKUGR_STOCK_EXCEL_SORT_BY,
} from "@/modules/excel-jobs/types/sku-excel-sort";
import type { SkuExcelSortOption } from "@/modules/excel-jobs/components/controls/sku-excel-sort-control";

const DEFAULT_SORT_OPTION: SkuExcelSortOption = {
  value: "default",
  label: "За замовчуванням",
};

export const SKU_SKUGR_SALES_EXCEL_SORT_OPTIONS: readonly SkuExcelSortOption[] =
  [
    DEFAULT_SORT_OPTION,
    ...SKU_SKUGR_SALES_EXCEL_SORT_BY.map((value) => ({
      value,
      label: SKU_EXCEL_SORT_BY_LABELS[value],
    })),
  ];

export const SKU_SKUGR_STOCK_EXCEL_SORT_OPTIONS: readonly SkuExcelSortOption[] =
  [
    DEFAULT_SORT_OPTION,
    ...SKU_SKUGR_STOCK_EXCEL_SORT_BY.map((value) => ({
      value,
      label: SKU_EXCEL_SORT_BY_LABELS[value],
    })),
  ];

export const SKU_KONK_SALES_EXCEL_SORT_OPTIONS: readonly SkuExcelSortOption[] =
  [
    DEFAULT_SORT_OPTION,
    { value: "sales", label: SKU_EXCEL_SORT_BY_LABELS.sales },
    { value: "revenue", label: SKU_EXCEL_SORT_BY_LABELS.revenue },
  ];
