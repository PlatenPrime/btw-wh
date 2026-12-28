import { Dialog } from "@/components/ui/dialog";
import type { BoxDto } from "@/modules/boxes/api/types";
import { useState } from "react";
import { UpdateBoxDialogView } from "./UpdateBoxDialogView";

interface UpdateBoxDialogProps {
  box: BoxDto;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function UpdateBoxDialog({
  box,
  open: controlledOpen,
  onOpenChange,
}: UpdateBoxDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const handleOpenChange = isControlled ? onOpenChange : setInternalOpen;

  const handleSuccess = () => {
    handleOpenChange?.(false);
  };

  const handleCancel = () => {
    handleOpenChange?.(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <UpdateBoxDialogView
        box={box}
        onSuccess={handleSuccess}
        onCancel={handleCancel}
      />
    </Dialog>
  );
}
