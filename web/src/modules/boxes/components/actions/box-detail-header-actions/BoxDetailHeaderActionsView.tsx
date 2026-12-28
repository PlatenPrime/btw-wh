import type { BoxDto } from "@/modules/boxes/api/types";
import { DeleteBoxDialog } from "@/modules/boxes/components/dialogs/delete-box-dialog";
import { UpdateBoxDialog } from "@/modules/boxes/components/dialogs/update-box-dialog";

interface BoxDetailHeaderActionsViewProps {
  box: BoxDto;
  updateDialogOpen: boolean;
  onUpdateDialogOpenChange: (open: boolean) => void;
  deleteDialogOpen: boolean;
  onDeleteDialogOpenChange: (open: boolean) => void;
  onDeleteSuccess: () => void;
}

export function BoxDetailHeaderActionsView({
  box,
  updateDialogOpen,
  onUpdateDialogOpenChange,
  deleteDialogOpen,
  onDeleteDialogOpenChange,
  onDeleteSuccess,
}: BoxDetailHeaderActionsViewProps) {
  return (
    <>
      <UpdateBoxDialog
        box={box}
        open={updateDialogOpen}
        onOpenChange={onUpdateDialogOpenChange}
      />
      <DeleteBoxDialog
        box={box}
        open={deleteDialogOpen}
        onOpenChange={onDeleteDialogOpenChange}
        onSuccess={onDeleteSuccess}
      />
    </>
  );
}
