import { Dialog } from "@/components/ui/dialog";
import type { BoxDto } from "@/modules/boxes/api/types";
import { useState } from "react";
import { DeleteBoxDialogView } from "./DeleteBoxDialogView";
import { useDeleteBoxDialog } from "./useDeleteBoxDialog";

interface DeleteBoxDialogProps {
  box: BoxDto;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSuccess?: () => void;
}

export function DeleteBoxDialog({
  box,
  open: controlledOpen,
  onOpenChange,
  onSuccess,
}: DeleteBoxDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const handleOpenChange = isControlled ? onOpenChange : setInternalOpen;

  const { isDeleting, handleDelete } = useDeleteBoxDialog({
    box,
    onSuccess,
  });

  const handleDeleteAndClose = async () => {
    try {
      await handleDelete();
      handleOpenChange?.(false);
    } catch {
      // Тост уже показала мутація
    }
  };

  const handleCancel = () => {
    handleOpenChange?.(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DeleteBoxDialogView
        box={box}
        isDeleting={isDeleting}
        onDelete={handleDeleteAndClose}
        onCancel={handleCancel}
      />
    </Dialog>
  );
}
