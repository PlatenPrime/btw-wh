import {
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { BoxDto } from "@/modules/boxes/api/types";
import { UpdateBoxForm } from "@/modules/boxes/components/forms/update-box-form";

interface UpdateBoxDialogViewProps {
  box: BoxDto;
  onSuccess: () => void;
  onCancel: () => void;
}

export function UpdateBoxDialogView({
  box,
  onSuccess,
  onCancel,
}: UpdateBoxDialogViewProps) {
  return (
    <DialogContent className="sm:max-w-[500px]">
      <DialogHeader>
        <DialogTitle>Редагувати коробку</DialogTitle>
      </DialogHeader>
      <UpdateBoxForm box={box} onSuccess={onSuccess} onCancel={onCancel} />
    </DialogContent>
  );
}
