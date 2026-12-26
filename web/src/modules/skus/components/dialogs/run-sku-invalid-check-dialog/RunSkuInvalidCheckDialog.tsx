import { Dialog } from "@/components/ui/dialog";
import type { KonkDto } from "@/modules/konks/api/types";
import { SKUS_EXCEL_ALL_KONKS_VALUE } from "@/modules/skus/components/dialogs/skus-excel-konk-scope";
import { RunSkuInvalidCheckDialogView } from "@/modules/skus/components/dialogs/run-sku-invalid-check-dialog/RunSkuInvalidCheckDialogView";
import { useRunSkuInvalidCheckDialog } from "@/modules/skus/components/dialogs/run-sku-invalid-check-dialog/useRunSkuInvalidCheckDialog";
import { format, startOfMonth, subMonths } from "date-fns";
import { useEffect, useState } from "react";
import type { DateRange } from "react-day-picker";

function getDefaultDateRange(): DateRange {
  const to = new Date();
  const from = startOfMonth(subMonths(to, 1));
  return { from, to };
}

function defaultKonkSelection(filterKonkName: string): string {
  const trimmed = filterKonkName.trim();
  return trimmed || SKUS_EXCEL_ALL_KONKS_VALUE;
}

interface RunSkuInvalidCheckDialogProps {
  konks: KonkDto[];
  filterKonkName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RunSkuInvalidCheckDialog({
  konks,
  filterKonkName,
  open,
  onOpenChange,
}: RunSkuInvalidCheckDialogProps) {
  const [dateRange, setDateRange] = useState<DateRange | undefined>(
    getDefaultDateRange,
  );
  const [konkName, setKonkName] = useState(() =>
    defaultKonkSelection(filterKonkName),
  );

  const { isRunning, handleRun } = useRunSkuInvalidCheckDialog({
    onSuccess: () => onOpenChange(false),
  });

  useEffect(() => {
    if (open) {
      setDateRange(getDefaultDateRange());
      setKonkName(defaultKonkSelection(filterKonkName));
    }
  }, [open, filterKonkName]);

  const handleRunAndClose = () => {
    const from = dateRange?.from;
    const to = dateRange?.to;
    if (!from || !to || from > to) return;

    handleRun({
      dateFrom: format(from, "yyyy-MM-dd"),
      dateTo: format(to, "yyyy-MM-dd"),
      konkName,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <RunSkuInvalidCheckDialogView
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        konkName={konkName}
        onKonkNameChange={setKonkName}
        konks={konks}
        isRunning={isRunning}
        onRun={handleRunAndClose}
        onCancel={() => onOpenChange(false)}
      />
    </Dialog>
  );
}
