import { Image } from "@/components/shared/media/image/Image";
import {
  URL_DIALOG_IMAGE_FALLBACK,
  UrlDialogImage,
} from "@/components/shared/dialogs";
import { Badge } from "@/components/ui/badge";
import {
  CatalogGridCard,
  CatalogGridCardMeta,
} from "@/components/shared/cards";
import { cn } from "@/lib/utils";
import { typography } from "@/lib/typography";
import type { KonkDto } from "@/modules/konks/api/types";
import type { ProdDto } from "@/modules/prods/api/types";
import type { SkuDto } from "@/modules/skus/api/types";
import { Barcode, Factory, Store } from "lucide-react";
import { Link } from "react-router";

const SKU_CARD_PLACEHOLDER =
  "https://placehold.co/400x400?text=SKU&font=roboto";

interface SkuGridCardViewProps {
  sku: SkuDto;
  konk: KonkDto | undefined;
  prod: ProdDto | undefined;
}

export function SkuGridCardView({ sku, prod, konk }: SkuGridCardViewProps) {
  const hasImage = Boolean(sku.imageUrl?.trim());
  const artikul = sku.artikul?.trim();

  return (
    <CatalogGridCard
      badge={
        sku.isInvalid === true ? (
          <Badge variant="destructive">Невалідний</Badge>
        ) : undefined
      }
      media={
        hasImage ? (
          <UrlDialogImage
            imageUrl={sku.imageUrl}
            alt={sku.title}
            fallbackSrc={URL_DIALOG_IMAGE_FALLBACK}
            previewClassName="size-full"
            imageClassName="object-contain"
          />
        ) : (
          <Image
            src={SKU_CARD_PLACEHOLDER}
            alt=""
            className="size-full object-contain"
          />
        )
      }
      title={
        <Link
          to={`/sku/skus/${sku._id}`}
          className="flex min-w-0 hover:underline"
        >
          <span className={cn("line-clamp-2", typography.gridTitle)}>
            {sku.title}
          </span>
        </Link>
      }
      meta={
        <div className="grid gap-1.5">
          <div className="grid grid-cols-2 gap-2">
            <CatalogGridCardMeta icon={Store} label="Конкурент">
              {konk?.title || sku.konkName}
            </CatalogGridCardMeta>
            <CatalogGridCardMeta icon={Factory} label="Виробник">
              {prod?.title || sku.prodName}
            </CatalogGridCardMeta>
          </div>
          {artikul ? (
            <CatalogGridCardMeta icon={Barcode} label="Артикул">
              <span className="tabular-nums">{artikul}</span>
            </CatalogGridCardMeta>
          ) : null}
        </div>
      }
    />
  );
}
