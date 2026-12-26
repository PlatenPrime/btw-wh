import { useStartApiTask } from "@/modules/apitasks";

interface UseCorrectPackFlipDialogProps {
  skuId: string;
  skuTitle: string;
  onSuccess?: () => void;
}

interface UseCorrectPackFlipDialogReturn {
  isApplying: boolean;
  handleApply: (anchorDates: string[]) => boolean;
}

export function useCorrectPackFlipDialog({
  skuId,
  skuTitle,
  onSuccess,
}: UseCorrectPackFlipDialogProps): UseCorrectPackFlipDialogReturn {
  const { startTask, isStarting } = useStartApiTask();

  const handleApply = (anchorDates: string[]): boolean => {
    const unique = [...new Set(anchorDates.filter(Boolean))].sort();
    if (isStarting || !skuId || unique.length === 0) {
      return false;
    }

    void startTask({
      kind: "sku-slices.pack-flip.correct",
      params: { skuId, anchorDates: unique },
      title: `Коригування скачка фасовки · ${skuTitle}`,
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
    isApplying: isStarting,
    handleApply,
  };
}
