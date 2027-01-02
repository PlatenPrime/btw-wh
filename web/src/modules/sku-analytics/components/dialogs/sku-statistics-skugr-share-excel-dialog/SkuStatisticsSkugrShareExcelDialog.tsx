import { Dialog } from "@/components/ui/dialog";
import {
  DEFAULT_SKU_EXCEL_SORT_ORDER,
  buildSkuExcelSortParams,
  useStartExcelJob,
  type SkuExcelSortByValue,
  type SkuExcelSortOrder,
} from "@/modules/excel-jobs";
import { useCallback, useEffect, useState } from "react";
import { SkuStatisticsSkugrShareExcelDialogView } from "./SkuStatisticsSkugrShareExcelDialogView";

interface SkuStatisticsSkugrShareExcelDialogProps {
  skugrId: string;
  dateFrom: string;
  dateTo: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function SkuStatisticsSkugrShareExcelDialog({
  skugrId,
  dateFrom,
  dateTo,
  open: controlledOpen,
  onOpenChange,
}: SkuStatisticsSkugrShareExcelDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [sortBy, setSortBy] = useState<SkuExcelSortByValue>("default");
  const [sortOrder, setSortOrder] = useState<SkuExcelSortOrder>(
    DEFAULT_SKU_EXCEL_SORT_ORDER,
  );
  const [includeImages, setIncludeImages] = useState(true);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const handleOpenChange: (open: boolean) => void =
    isControlled && onOpenChange ? onOpenChange : setInternalOpen;

  const { startJob, isStarting } = useStartExcelJob();

  const canSubmit = Boolean(skugrId && dateFrom && dateTo);

  const handleDownload = useCallback(async () => {
    if (!canSubmit) return;

    try {
      const job = await startJob({
        kind: "sku-skugr-skus-share",
        params: {
          skugrId,
          dateFrom,
          dateTo,
          ...buildSkuExcelSortParams(sortBy, sortOrder),
          ...(includeImages ? { includeImages: true } : {}),
        },
        title: includeImages
          ? "Статистика SKU: частки з фото"
          : "Статистика SKU: частки",
      });
      if (job) handleOpenChange(false);
    } catch {
      // toast in provider
    }
  }, [
    canSubmit,
    sortBy,
    sortOrder,
    includeImages,
    skugrId,
    dateFrom,
    dateTo,
    startJob,
    handleOpenChange,
  ]);

  const handleCancel = useCallback(() => {
    handleOpenChange(false);
  }, [handleOpenChange]);

  useEffect(() => {
    if (open) {
      setSortBy("default");
      setSortOrder(DEFAULT_SKU_EXCEL_SORT_ORDER);
      setIncludeImages(true);
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <SkuStatisticsSkugrShareExcelDialogView
        dateFrom={dateFrom}
        dateTo={dateTo}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        sortOrder={sortOrder}
        onSortOrderChange={setSortOrder}
        includeImages={includeImages}
        onIncludeImagesChange={setIncludeImages}
        isExporting={isStarting}
        isDownloadDisabled={!canSubmit}
        onDownload={handleDownload}
        onCancel={handleCancel}
      />
    </Dialog>
  );
}
