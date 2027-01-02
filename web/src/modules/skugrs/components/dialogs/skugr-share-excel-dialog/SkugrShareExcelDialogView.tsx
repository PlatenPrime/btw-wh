import { DialogActions } from "@/components/shared/dialogs";
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import {
  IncludeImagesControl,
  SKU_SKUGR_SALES_EXCEL_SORT_OPTIONS,
  SkuExcelSortControl,
  type SkuExcelSortByValue,
  type SkuExcelSortOrder,
} from "@/modules/excel-jobs";
import type { DateRange } from "react-day-picker";
import { typography } from "@/lib/typography";

interface SkugrShareExcelDialogViewProps {
  dateRange: DateRange | undefined;
  onDateRangeChange: (range: DateRange | undefined) => void;
  includeImages: boolean;
  onIncludeImagesChange: (value: boolean) => void;
  sortBy: SkuExcelSortByValue;
  onSortByChange: (value: SkuExcelSortByValue) => void;
  sortOrder: SkuExcelSortOrder;
  onSortOrderChange: (value: SkuExcelSortOrder) => void;
  isExporting: boolean;
  onDownload: () => void;
  onCancel: () => void;
}

export function SkugrShareExcelDialogView({
  dateRange,
  onDateRangeChange,
  includeImages,
  onIncludeImagesChange,
  sortBy,
  onSortByChange,
  sortOrder,
  onSortOrderChange,
  isExporting,
  onDownload,
  onCancel,
}: SkugrShareExcelDialogViewProps) {
  const from = dateRange?.from;
  const to = dateRange?.to;
  const isRangeValid = from !== undefined && to !== undefined && from <= to;

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>Експорт Excel часток SKU товарної групи</DialogTitle>
      </DialogHeader>
      <div className="flex flex-col gap-4">
        <p className={typography.pageDescription}>
          Таблиця часток продажів і виручки кожного SKU групи за обраний період.
        </p>
        <SkuExcelSortControl
          sortBy={sortBy}
          sortOrder={sortOrder}
          options={SKU_SKUGR_SALES_EXCEL_SORT_OPTIONS}
          onSortByChange={onSortByChange}
          onSortOrderChange={onSortOrderChange}
          disabled={isExporting}
          idPrefix="skugr-share-excel"
        />
        <IncludeImagesControl
          checked={includeImages}
          onCheckedChange={onIncludeImagesChange}
          disabled={isExporting}
          id="skugr-share-excel-include-images"
        />
        <div className="flex justify-center">
          <Calendar
            mode="range"
            selected={dateRange}
            onSelect={onDateRangeChange}
            disabled={(date) => date > new Date()}
            numberOfMonths={1}
          />
        </div>
        <DialogActions
          onCancel={onCancel}
          onSubmit={onDownload}
          isSubmitting={isExporting}
          submitText="Скачати"
          submitLoadingText="Готуємо..."
          isDisabled={!isRangeValid}
          variant="default"
          className="justify-end"
        />
      </div>
    </DialogContent>
  );
}
