import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { typography } from "@/lib/typography";
import {
  SKU_EXCEL_SORT_ORDER_LABELS,
  type SkuExcelSortByValue,
  type SkuExcelSortOrder,
} from "@/modules/excel-jobs/types/sku-excel-sort";

export interface SkuExcelSortOption {
  value: SkuExcelSortByValue;
  label: string;
}

interface SkuExcelSortControlViewProps {
  sortBy: SkuExcelSortByValue;
  sortOrder: SkuExcelSortOrder;
  options: readonly SkuExcelSortOption[];
  onSortByChange: (value: SkuExcelSortByValue) => void;
  onSortOrderChange: (value: SkuExcelSortOrder) => void;
  disabled?: boolean;
  idPrefix: string;
}

export function SkuExcelSortControlView({
  sortBy,
  sortOrder,
  options,
  onSortByChange,
  onSortOrderChange,
  disabled = false,
  idPrefix,
}: SkuExcelSortControlViewProps) {
  const isOrderEnabled = sortBy !== "default";

  return (
    <div className="grid gap-3">
      <div className="grid gap-2">
        <p className={typography.formLabel}>Сортування товарів у файлі</p>
        <Select
          value={sortBy}
          onValueChange={(value) =>
            onSortByChange(value as SkuExcelSortByValue)
          }
          disabled={disabled}
        >
          <SelectTrigger
            id={`${idPrefix}-sort-by`}
            className="w-full"
            aria-label="Сортування"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-2">
        <p className={typography.formLabel}>Порядок</p>
        <Select
          value={sortOrder}
          onValueChange={(value) =>
            onSortOrderChange(value as SkuExcelSortOrder)
          }
          disabled={disabled || !isOrderEnabled}
        >
          <SelectTrigger
            id={`${idPrefix}-sort-order`}
            className="w-full"
            aria-label="Порядок сортування"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="desc">
              {SKU_EXCEL_SORT_ORDER_LABELS.desc}
            </SelectItem>
            <SelectItem value="asc">
              {SKU_EXCEL_SORT_ORDER_LABELS.asc}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
