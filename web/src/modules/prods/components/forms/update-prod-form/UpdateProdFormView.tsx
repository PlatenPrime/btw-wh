import { DialogActions } from "@/components/shared/dialogs";
import { Image } from "@/components/shared/media/image/Image";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import type { UpdateProdFormValues } from "@/modules/prods/components/forms/schema";
import type { UseFormReturn } from "react-hook-form";
import { typography } from "@/lib/typography";

const PREVIEW_PLACEHOLDER =
  "https://placehold.co/200x200?text=Лого&font=roboto";

interface UpdateProdFormViewProps {
  form: UseFormReturn<UpdateProdFormValues>;
  onSubmit: (data: UpdateProdFormValues) => void;
  onCancel?: () => void;
  isLoading?: boolean;
  imagePreviewUrl?: string;
}

export function UpdateProdFormView({
  form,
  onSubmit,
  onCancel,
  isLoading = false,
  imagePreviewUrl,
}: UpdateProdFormViewProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr,auto]">
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="update-name">Ключ (name)</Label>
            <Input
              id="update-name"
              {...register("name")}
              placeholder="manufacturer-slug"
              disabled={isLoading}
            />
            {errors.name && (
              <p className={typography.formError}>{errors.name.message}</p>
            )}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="update-title">Назва</Label>
            <Input
              id="update-title"
              {...register("title")}
              placeholder="Повна назва виробника"
              disabled={isLoading}
            />
            {errors.title && (
              <p className={typography.formError}>{errors.title.message}</p>
            )}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="update-imageUrl">URL зображення</Label>
            <Input
              id="update-imageUrl"
              {...register("imageUrl")}
              placeholder="https://..."
              type="url"
              disabled={isLoading}
            />
            {errors.imageUrl && (
              <p className={typography.formError}>{errors.imageUrl.message}</p>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Label className={typography.formHint}>Превʼю</Label>
          <div className="bg-muted mx-auto aspect-square w-32 shrink-0 overflow-hidden rounded-lg border">
            {imagePreviewUrl ? (
              <Image
                src={imagePreviewUrl}
                alt="Превʼю логотипу"
                className="size-full object-contain"
                fallbackSrc={PREVIEW_PLACEHOLDER}
              />
            ) : (
              <div className="flex size-full items-center justify-center">
                <Skeleton className="size-full" />
              </div>
            )}
          </div>
        </div>
      </div>

      {errors.root && (
        <p className={typography.formError}>{errors.root.message}</p>
      )}

      <DialogActions
        onCancel={onCancel}
        onSubmit={handleSubmit(onSubmit)}
        isSubmitting={isLoading}
        submitText="Зберегти"
      />
    </form>
  );
}
