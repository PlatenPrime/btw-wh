import { Dialog } from "@/components/ui/dialog";
import { useState } from "react";
import { CreateBoxDialogView } from "./CreateBoxDialogView";

interface CreateBoxDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function CreateBoxDialog({
  open: controlledOpen,
  onOpenChange,
}: CreateBoxDialogProps) {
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
      <CreateBoxDialogView onSuccess={handleSuccess} onCancel={handleCancel} />
    </Dialog>
  );
}
