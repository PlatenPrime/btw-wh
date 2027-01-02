import { Image } from "@/components/shared/media/image/Image";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export const URL_DIALOG_IMAGE_FALLBACK =
  "https://placehold.co/400x400?text=Image&font=roboto";

interface UrlDialogImageProps {
  imageUrl: string;
  alt: string;
  /** Классы для области превью (размеры, скругление). */
  previewClassName?: string;
  /** Классы для самого изображения внутри превью. */
  imageClassName?: string;
  fallbackSrc?: string;
}

/**
 * Превью по URL; по клику — диалог с изображением в крупном размере.
 * При пустом `imageUrl` после trim ничего не рендерит.
 */
export function UrlDialogImage({
  imageUrl,
  alt,
  previewClassName,
  imageClassName,
  fallbackSrc = URL_DIALOG_IMAGE_FALLBACK,
}: UrlDialogImageProps) {
  const src = imageUrl.trim();
  if (!src) return null;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className={cn(
            "m-0 block cursor-pointer overflow-hidden border-0 bg-transparent p-0 text-left",
            previewClassName,
          )}
        >
          <Image
            src={src}
            alt={alt}
            fallbackSrc={fallbackSrc}
            className={cn("size-full object-cover", imageClassName)}
            loading="lazy"
          />
        </button>
      </DialogTrigger>
      <DialogContent className="border-card-border bg-surface-3 shadow-elevation-4 flex max-h-[90vh] min-h-40 max-w-[95vw] justify-center rounded-xl border p-0">
        <Image
          src={src}
          alt={alt}
          fallbackSrc={fallbackSrc}
          className="max-h-[85vh] w-auto max-w-full rounded-xl object-contain"
        />
      </DialogContent>
    </Dialog>
  );
}
