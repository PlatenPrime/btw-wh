import { CreateBoxDialog } from "@/modules/boxes/components/dialogs/create-box-dialog";

interface BoxesHeaderActionsViewProps {
  createDialogOpen: boolean;
  onCreateDialogOpenChange: (open: boolean) => void;
}

export function BoxesHeaderActionsView({
  createDialogOpen,
  onCreateDialogOpenChange,
}: BoxesHeaderActionsViewProps) {
  return (
    <CreateBoxDialog
      open={createDialogOpen}
      onOpenChange={onCreateDialogOpenChange}
    />
  );
}
