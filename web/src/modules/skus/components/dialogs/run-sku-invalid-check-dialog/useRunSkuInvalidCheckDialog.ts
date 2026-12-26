import { useStartApiTask } from "@/modules/apitasks";
import { SKUS_EXCEL_ALL_KONKS_VALUE } from "@/modules/skus/components/dialogs/skus-excel-konk-scope";

interface UseRunSkuInvalidCheckDialogProps {
  onSuccess?: () => void;
}

interface RunSkuInvalidCheckParams {
  dateFrom: string;
  dateTo: string;
  /** `all` or empty — omit konkName, backend scans every competitor. */
  konkName?: string;
}

interface UseRunSkuInvalidCheckDialogReturn {
  isRunning: boolean;
  handleRun: (params: RunSkuInvalidCheckParams) => boolean;
}

export function useRunSkuInvalidCheckDialog({
  onSuccess,
}: UseRunSkuInvalidCheckDialogProps = {}): UseRunSkuInvalidCheckDialogReturn {
  const { startTask, isStarting } = useStartApiTask();

  const handleRun = ({
    dateFrom,
    dateTo,
    konkName,
  }: RunSkuInvalidCheckParams): boolean => {
    if (isStarting || !dateFrom || !dateTo) {
      return false;
    }

    const trimmedKonk = konkName?.trim() ?? "";
    const isAllKonks =
      !trimmedKonk || trimmedKonk === SKUS_EXCEL_ALL_KONKS_VALUE;
    const scopeLabel = isAllKonks ? "усі" : trimmedKonk;

    const params: Record<string, unknown> = { dateFrom, dateTo };
    if (!isAllKonks) {
      params.konkName = trimmedKonk;
    }

    void startTask({
      kind: "sku-slices.fill-holes.run",
      params,
      title: `Перевірка невалідних SKU · ${scopeLabel} · ${dateFrom}…${dateTo}`,
    })
      .then((task) => {
        if (task) onSuccess?.();
      })
      .catch(() => {
        // toast у provider
      });

    return true;
  };

  return {
    isRunning: isStarting,
    handleRun,
  };
}
