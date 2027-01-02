import type {
  SkuExcelSortByValue,
  SkuExcelSortOrder,
} from "@/modules/excel-jobs/types/sku-excel-sort";
import {
  SkuExcelSortControlView,
  type SkuExcelSortOption,
} from "./SkuExcelSortControlView";

export interface SkuExcelSortControlProps {
  sortBy: SkuExcelSortByValue;
  sortOrder: SkuExcelSortOrder;
  options: readonly SkuExcelSortOption[];
  onSortByChange: (value: SkuExcelSortByValue) => void;
  onSortOrderChange: (value: SkuExcelSortOrder) => void;
  disabled?: boolean;
  idPrefix: string;
}

export function SkuExcelSortControl(props: SkuExcelSortControlProps) {
  return <SkuExcelSortControlView {...props} />;
}
