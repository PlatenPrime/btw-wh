import { Dialog } from "@/components/ui/dialog";
import {
  DEFAULT_SKU_EXCEL_SORT_ORDER,
  DEFAULT_SKU_SALES_EXCEL_METRICS,
  buildSkuExcelSortParams,
  useStartExcelJob,
  type SkuExcelSortByValue,
  type SkuExcelSortOrder,
  type SkuSalesExcelMetric,
} from "@/modules/excel-jobs";
import { format } from "date-fns";
import type { DateRange } from "react-day-picker";
import { useCallback, useEffect, useState } from "react";
import { SkugrSalesExcelDialogView } from "./SkugrSalesExcelDialogView";

function getDefaultDateRange(): DateRange {
  const now = new Date();
  const from = new Date(now.getFullYear(), now.getMonth(), 1);
  const to = new Date(now);
  return { from, to };
}

interface SkugrSalesExcelDialogProps {
  skugrId: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function SkugrSalesExcelDialog({
  skugrId,
  open: controlledOpen,
  onOpenChange,
}: SkugrSalesExcelDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange | undefined>(
    getDefaultDateRange,
  );
  const [selectedMetrics, setSelectedMetrics] = useState<SkuSalesExcelMetric[]>(
    () => [...DEFAULT_SKU_SALES_EXCEL_METRICS],
  );
  const [includeImages, setIncludeImages] = useState(false);
  const [sortBy, setSortBy] = useState<SkuExcelSortByValue>("default");
  const [sortOrder, setSortOrder] = useState<SkuExcelSortOrder>(
    DEFAULT_SKU_EXCEL_SORT_ORDER,
  );

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const handleOpenChange: (open: boolean) => void =
    isControlled && onOpenChange ? onOpenChange : setInternalOpen;

  const { startJob, isStarting } = useStartExcelJob();

  const handleDownload = useCallback(async () => {
    const from = dateRange?.from;
    const to = dateRange?.to;
    if (!from || !to || from > to || selectedMetrics.length === 0) return;
    const dateFrom = format(from, "yyyy-MM-dd");
    const dateTo = format(to, "yyyy-MM-dd");
    try {
      const job = await startJob({
        kind: "sku-skugr-sales",
        params: {
          skugrId,
          dateFrom,
          dateTo,
          metrics: selectedMetrics,
          ...buildSkuExcelSortParams(sortBy, sortOrder),
          ...(includeImages ? { includeImages: true } : {}),
        },
        title: "Skugr: продажі",
      });
      if (job) handleOpenChange(false);
    } catch {
      // toast in provider
    }
  }, [
    skugrId,
    dateRange,
    selectedMetrics,
    includeImages,
    sortBy,
    sortOrder,
    startJob,
    handleOpenChange,
  ]);

  const handleCancel = useCallback(() => {
    handleOpenChange(false);
  }, [handleOpenChange]);

  useEffect(() => {
    if (open) {
      setDateRange(getDefaultDateRange());
      setSelectedMetrics([...DEFAULT_SKU_SALES_EXCEL_METRICS]);
      setIncludeImages(false);
      setSortBy("default");
      setSortOrder(DEFAULT_SKU_EXCEL_SORT_ORDER);
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <SkugrSalesExcelDialogView
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        selectedMetrics={selectedMetrics}
        onSelectedMetricsChange={setSelectedMetrics}
        includeImages={includeImages}
        onIncludeImagesChange={setIncludeImages}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        sortOrder={sortOrder}
        onSortOrderChange={setSortOrder}
        isExporting={isStarting}
        onDownload={handleDownload}
        onCancel={handleCancel}
      />
    </Dialog>
  );
}
