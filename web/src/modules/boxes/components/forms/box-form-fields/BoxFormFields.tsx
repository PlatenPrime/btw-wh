import { DialogActions } from "@/components/shared/dialogs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { typography } from "@/lib/typography";
import type { ArtDto } from "@/modules/arts/api/types/dto";
import { ArtImage } from "@/modules/arts/components/elements/art-image/ArtImage";
import { BoxArrayField } from "@/modules/boxes/components/forms/box-array-field";
import type { BoxFormValues } from "@/modules/boxes/components/forms/schema";
import type { UseFormReturn } from "react-hook-form";

interface BoxFormFieldsProps {
  form: UseFormReturn<BoxFormValues>;
  artikul: string;
  onArtikulChange: (value: string) => void;
  artData?: ArtDto;
  isArtLoading: boolean;
  isSubmitting: boolean;
  submitText: string;
  submitVariant: "success" | "edit";
  onSubmit: (data: BoxFormValues) => void;
  onCancel?: () => void;
}

export function BoxFormFields({
  form,
  artikul,
  onArtikulChange,
  artData,
  isArtLoading,
  isSubmitting,
  submitText,
  submitVariant,
  onSubmit,
  onCancel,
}: BoxFormFieldsProps) {
  const {
    handleSubmit,
    formState: { errors },
  } = form;

  const handleFormSubmit = handleSubmit(onSubmit);

  return (
    <form onSubmit={handleFormSubmit} className="grid gap-4">
      <div className="bg-muted/50 min-h-24 rounded-lg border p-3">
        {artData ? (
          <div className="flex items-center gap-3">
            <ArtImage artikul={artikul} />
            <div className="grid min-w-0 flex-1 gap-0.5">
              <p className={typography.formLabel}>{artData.nameukr}</p>
              <p className={typography.formHint}>{artikul}</p>
            </div>
          </div>
        ) : (
          <div className="flex min-h-16 items-center justify-center">
            <p className={typography.pageDescription}>
              {isArtLoading
                ? "Пошук артикула..."
                : "Введіть артикул для перегляду"}
            </p>
          </div>
        )}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="box-artikul">Артикул</Label>
        <Input
          id="box-artikul"
          value={artikul}
          onChange={(event) => onArtikulChange(event.target.value)}
          placeholder="1111-1111"
          disabled={isSubmitting}
          maxLength={9}
          className={errors.artikul ? "border-destructive" : ""}
        />
        {errors.artikul ? (
          <p className={typography.formError}>{errors.artikul.message}</p>
        ) : null}
        {artikul.length === 9 && !artData && !isArtLoading ? (
          <p className={typography.formError}>Артикул не знайдено</p>
        ) : null}
      </div>

      <BoxArrayField
        form={form}
        name="barcodes"
        label="Штрихкоди"
        addLabel="Додати"
        placeholder="Штрихкод коробки"
        disabled={isSubmitting}
        error={errors.barcodes?.message ?? errors.barcodes?.root?.message}
      />

      <BoxArrayField
        form={form}
        name="quants"
        label="Фасовки"
        addLabel="Додати"
        placeholder="Кількість у коробці"
        disabled={isSubmitting}
        inputMode="decimal"
        error={errors.quants?.message ?? errors.quants?.root?.message}
      />

      {errors.root ? (
        <p className={typography.formError}>{errors.root.message}</p>
      ) : null}

      <DialogActions
        onCancel={onCancel}
        onSubmit={handleFormSubmit}
        isSubmitting={isSubmitting}
        submitText={submitText}
        variant={submitVariant}
        isDisabled={artikul.trim().length === 0}
      />
    </form>
  );
}
