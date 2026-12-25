import { DialogActions } from "@/components/shared/dialogs";
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { typography } from "@/lib/typography";

interface FillSkugrSkusDialogViewProps {
  konkName: string;
  maxPagesInput: string;
  isSubmitting: boolean;
  onMaxPagesChange: (value: string) => void;
  onCancel: () => void;
  onSubmit: () => void;
}

export function FillSkugrSkusDialogView({
  konkName,
  maxPagesInput,
  isSubmitting,
  onMaxPagesChange,
  onCancel,
  onSubmit,
}: FillSkugrSkusDialogViewProps) {
  const isSvbum = konkName.trim().toLowerCase() === "svbum";

  return (
    <DialogContent className="sm:max-w-md">
      <div className="grid gap-4">
        <DialogHeader>
          <DialogTitle>Заповнити групу товарами</DialogTitle>
          <DialogDescription>
            Підтягнути товари з сайту конкурента{" "}
            <span className="font-medium">{konkName}</span>. У групі має бути
            посилання на першу сторінку категорії з потрібними фільтрами в
            адресі.
          </DialogDescription>
        </DialogHeader>

        {isSvbum ? (
          <p className={typography.formHint}>
            Для СвятоБум не прибирайте з адреси параметр ocf — інакше підтягне
            весь розділ, а не вибрану підбірку.
          </p>
        ) : null}

        <div className="grid gap-2">
          <Label htmlFor="fill-max-pages">
            Макс. сторінок (необов&apos;язково)
          </Label>
          <Input
            id="fill-max-pages"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="1–200, порожньо = за замовчуванням"
            value={maxPagesInput}
            onChange={(e) =>
              onMaxPagesChange(e.target.value.replace(/\D/g, ""))
            }
            disabled={isSubmitting}
          />
        </div>

        <DialogActions
          onCancel={onCancel}
          onSubmit={onSubmit}
          cancelText="Скасувати"
          submitText="Запустити"
          submitLoadingText="Завантаження..."
          isSubmitting={isSubmitting}
          className="w-full"
        />
      </div>
    </DialogContent>
  );
}
