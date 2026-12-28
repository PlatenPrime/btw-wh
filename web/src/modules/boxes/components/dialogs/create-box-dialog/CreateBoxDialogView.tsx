import {
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CreateBoxForm } from "@/modules/boxes/components/forms/create-box-form";

interface CreateBoxDialogViewProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export function CreateBoxDialogView({
  onSuccess,
  onCancel,
}: CreateBoxDialogViewProps) {
  return (
    <DialogContent className="sm:max-w-[500px]">
      <DialogHeader>
        <DialogTitle>Створити коробку</DialogTitle>
      </DialogHeader>
      <CreateBoxForm onSuccess={onSuccess} onCancel={onCancel} />
    </DialogContent>
  );
}
