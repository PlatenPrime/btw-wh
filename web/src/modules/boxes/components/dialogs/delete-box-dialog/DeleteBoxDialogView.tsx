import { DialogActions } from "@/components/shared/dialogs";
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { typography } from "@/lib/typography";
import type { BoxDto } from "@/modules/boxes/api/types";

interface DeleteBoxDialogViewProps {
  box: BoxDto;
  isDeleting: boolean;
  onDelete: () => Promise<void>;
  onCancel: () => void;
}

export function DeleteBoxDialogView({
  box,
  isDeleting,
  onDelete,
  onCancel,
}: DeleteBoxDialogViewProps) {
  return (
    <DialogContent className="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>Видалити коробку</DialogTitle>
      </DialogHeader>
      <div className="grid gap-4">
        <p className={typography.pageDescription}>
          Ви впевнені, що хочете видалити коробку артикула{" "}
          <strong>{box.artikul}</strong>? Цю дію неможливо скасувати.
        </p>
        <DialogActions
          onCancel={onCancel}
          onSubmit={onDelete}
          isSubmitting={isDeleting}
          submitText="Видалити"
          variant="destructive"
          className="justify-end"
        />
      </div>
    </DialogContent>
  );
}
