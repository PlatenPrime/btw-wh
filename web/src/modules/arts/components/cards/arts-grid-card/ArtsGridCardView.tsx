import {
  CatalogGridCard,
  CatalogGridCardMeta,
} from "@/components/shared/cards";
import { ImageBlurContainer } from "@/components/shared/media/image/ImageBlurContainer";
import { ArtDialogImage } from "@/modules/arts/components/dialogs/art-dialog-image/ArtDialogImage";
import { cn } from "@/lib/utils";
import { typography } from "@/lib/typography";
import { Factory, MapPin } from "lucide-react";
import { Link } from "react-router";

interface ArtsGridCardViewProps {
  artikul: string;
  nameukr: string;
  prodTitle?: string;
  zone?: string;
}

export function ArtsGridCardView({
  artikul,
  nameukr,
  prodTitle,
  zone,
}: ArtsGridCardViewProps) {
  const hasProd = Boolean(prodTitle?.trim());
  const hasZone = Boolean(zone?.trim());

  return (
    <CatalogGridCard
      media={
        <ImageBlurContainer artikul={artikul} className="size-full">
          <div className="flex size-full items-center justify-center p-3">
            <ArtDialogImage
              artikul={artikul}
              imageClassName="size-full rounded-none object-contain"
            />
          </div>
        </ImageBlurContainer>
      }
      title={
        <div className="grid min-w-0 gap-1">
          <Link
            to={`/arts/${artikul}`}
            className={cn("hover:underline", typography.gridTitle)}
          >
            {artikul}
          </Link>
          <p className={cn("line-clamp-2", typography.gridSubtitle)}>
            {nameukr}
          </p>
        </div>
      }
      meta={
        hasProd || hasZone ? (
          <div className="grid grid-cols-2 gap-2">
            <CatalogGridCardMeta icon={Factory} label="Виробник">
              {hasProd ? prodTitle : "—"}
            </CatalogGridCardMeta>
            <CatalogGridCardMeta icon={MapPin} label="Зона">
              <span className="tabular-nums">{hasZone ? zone : "—"}</span>
            </CatalogGridCardMeta>
          </div>
        ) : undefined
      }
    />
  );
}
