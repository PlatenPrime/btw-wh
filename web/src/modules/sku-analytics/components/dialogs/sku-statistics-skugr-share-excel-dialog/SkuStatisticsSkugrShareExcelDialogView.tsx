import { DialogActions } from "@/components/shared/dialogs";
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  IncludeImagesControl,
  SKU_SKUGR_SALES_EXCEL_SORT_OPTIONS,
  SkuExcelSortControl,
  type SkuExcelSortByValue,
  type SkuExcelSortOrder,
} from "@/modules/excel-jobs";
import { typography } from "@/lib/typography";

interface SkuStatisticsSkugrShareExcelDialogViewProps {
  dateFrom: string;
  dateTo: string;
  sortBy: SkuExcelSortByValue;
  onSortByChange: (value: SkuExcelSortByValue) => void;
  sortOrder: SkuExcelSortOrder;
  onSortOrderChange: (value: SkuExcelSortOrder) => void;
  includeImages: boolean;
  onIncludeImagesChange: (value: boolean) => void;
  isExporting: boolean;
  isDownloadDisabled: boolean;
  onDownload: () => void;
  onCancel: () => void;
}

export function SkuStatisticsSkugrShareExcelDialogView({
  dateFrom,
  dateTo,
  sortBy,
  onSortByChange,
  sortOrder,
  onSortOrderChange,
  includeImages,
  onIncludeImagesChange,
  isExporting,
  isDownloadDisabled,
  onDownload,
  onCancel,
}: SkuStatisticsSkugrShareExcelDialogViewProps) {
  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>
          {includeImages ? "Excel з картинками товарів" : "Excel часток SKU"}
        </DialogTitle>
      </DialogHeader>
      <div className="flex flex-col gap-4">
        <p className={typography.pageDescription}>
          Та сама таблиця часток за період на сторінці. Файл готується на
          сервері.
        </p>
        <div className="grid gap-1">
          <p className={typography.formLabel}>Період</p>
          <p className="text-foreground text-sm tabular-nums">
            {dateFrom} — {dateTo}
          </p>
        </div>
        <SkuExcelSortControl
          sortBy={sortBy}
          sortOrder={sortOrder}
          options={SKU_SKUGR_SALES_EXCEL_SORT_OPTIONS}
          onSortByChange={onSortByChange}
          onSortOrderChange={onSortOrderChange}
          disabled={isExporting}
          idPrefix="sku-statistics-skugr-share"
        />
        <IncludeImagesControl
          checked={includeImages}
          onCheckedChange={onIncludeImagesChange}
          disabled={isExporting}
          id="sku-statistics-skugr-share-include-images"
        />
        <DialogActions
          onCancel={onCancel}
          onSubmit={onDownload}
          isSubmitting={isExporting}
          submitText="Скачати"
          submitLoadingText="Готуємо..."
          isDisabled={isDownloadDisabled}
          variant="default"
          className="justify-end"
        />
      </div>
    </DialogContent>
  );
}
