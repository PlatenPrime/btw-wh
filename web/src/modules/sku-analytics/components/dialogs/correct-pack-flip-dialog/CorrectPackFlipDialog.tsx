import { Dialog } from "@/components/ui/dialog";
import { usePackFlipPreviewQuery } from "@/modules/sku-analytics/api/hooks/queries/usePackFlipPreviewQuery";
import { CorrectPackFlipDialogView } from "@/modules/sku-analytics/components/dialogs/correct-pack-flip-dialog/CorrectPackFlipDialogView";
import { useCorrectPackFlipDialog } from "@/modules/sku-analytics/components/dialogs/correct-pack-flip-dialog/useCorrectPackFlipDialog";
import { isAxiosError } from "axios";
import { useEffect, useState } from "react";

interface CorrectPackFlipDialogProps {
  skuId: string;
  skuTitle: string;
  dateFrom: string;
  dateTo: string;
  initialAnchorDates: string[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

function getPreviewErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const data = error.response?.data;
    if (
      data &&
      typeof data === "object" &&
      "message" in data &&
      typeof data.message === "string" &&
      data.message
    ) {
      return data.message;
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return "Не вдалося отримати preview скачка";
}

export function CorrectPackFlipDialog({
  skuId,
  skuTitle,
  dateFrom,
  dateTo,
  initialAnchorDates,
  open: controlledOpen,
  onOpenChange,
}: CorrectPackFlipDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [anchorDates, setAnchorDates] = useState<string[]>(initialAnchorDates);
  const [didSeedAnchors, setDidSeedAnchors] = useState(
    initialAnchorDates.length > 0,
  );

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const handleOpenChange: (open: boolean) => void =
    isControlled && onOpenChange ? onOpenChange : setInternalOpen;

  const initialAnchorKey = initialAnchorDates.join(",");

  const previewQuery = usePackFlipPreviewQuery({
    skuId,
    dateFrom,
    dateTo,
    anchorDates,
    enabled: open,
  });

  const { isApplying, handleApply } = useCorrectPackFlipDialog({
    skuId,
    skuTitle,
    onSuccess: () => handleOpenChange(false),
  });

  useEffect(() => {
    if (!open) return;
    const seeded = initialAnchorKey ? initialAnchorKey.split(",") : [];
    setAnchorDates(seeded);
    setDidSeedAnchors(seeded.length > 0);
  }, [open, initialAnchorKey]);

  useEffect(() => {
    if (!open || didSeedAnchors) return;
    const suggested = previewQuery.data?.data.suggestedAnchorDates ?? [];
    if (suggested.length === 0) return;
    setAnchorDates(suggested);
    setDidSeedAnchors(true);
  }, [open, didSeedAnchors, previewQuery.data]);

  const handleToggleAnchor = (date: string) => {
    setAnchorDates((current) => {
      if (current.includes(date)) {
        return current.filter((item) => item !== date);
      }
      return [...current, date].sort();
    });
    setDidSeedAnchors(true);
  };

  const handlePreview = () => {
    void previewQuery.refetch();
  };

  const handleApplyAndClose = () => {
    handleApply(anchorDates);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <CorrectPackFlipDialogView
        skuTitle={skuTitle}
        preview={previewQuery.data?.data ?? null}
        selectedAnchorDates={anchorDates}
        isLoading={previewQuery.isLoading}
        isPreviewing={previewQuery.isFetching && !previewQuery.isLoading}
        isApplying={isApplying}
        errorMessage={
          previewQuery.isError
            ? getPreviewErrorMessage(previewQuery.error)
            : null
        }
        onToggleAnchor={handleToggleAnchor}
        onPreview={handlePreview}
        onApply={handleApplyAndClose}
        onCancel={() => handleOpenChange(false)}
      />
    </Dialog>
  );
}
