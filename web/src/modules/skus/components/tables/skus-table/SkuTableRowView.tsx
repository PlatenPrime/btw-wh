import {
  UrlDialogImage,
  URL_DIALOG_IMAGE_FALLBACK,
} from "@/components/shared/dialogs";
import { EntityLabel } from "@/components/shared/entities/entity-label";
import { Image } from "@/components/shared/media/image/Image";
import {
  ListTableTruncate,
  listTableCellTruncateWide,
} from "@/components/shared/tables";
import { Badge } from "@/components/ui/badge";
import { TableCell, TableRow } from "@/components/ui/table";
import type { KonkDto } from "@/modules/konks/api/types";
import type { ProdDto } from "@/modules/prods/api/types";
import type { SkuDto } from "@/modules/skus/api/types";
import { Link } from "react-router";

const SKU_CARD_PLACEHOLDER = "https://placehold.co/96x96?text=SKU&font=roboto";

interface SkuTableRowViewProps {
  sku: SkuDto;
  konk: KonkDto | undefined;
  prod: ProdDto | undefined;
}

export function SkuTableRowView({ sku, konk, prod }: SkuTableRowViewProps) {
  const hasImage = Boolean(sku.imageUrl?.trim());

  return (
    <TableRow>
      <TableCell className="w-12">
        {hasImage ? (
          <UrlDialogImage
            imageUrl={sku.imageUrl}
            alt={sku.title}
            fallbackSrc={URL_DIALOG_IMAGE_FALLBACK}
            previewClassName="bg-muted size-10 rounded-md object-cover"
          />
        ) : (
          <div className="bg-muted size-10 overflow-hidden rounded-md">
            <Image
              src={SKU_CARD_PLACEHOLDER}
              alt=""
              className="size-full object-cover"
            />
          </div>
        )}
      </TableCell>
      <TableCell className="max-w-[320px] min-w-0">
        <Link to={`/sku/skus/${sku._id}`} className="hover:underline">
          <ListTableTruncate
            title={sku.title}
            className={`${listTableCellTruncateWide} font-medium`}
          />
        </Link>
      </TableCell>
      <TableCell className="max-w-[180px] min-w-0">
        <EntityLabel
          imageUrl={konk?.imageUrl}
          title={konk?.title}
          fallbackLabel={sku.konkName}
          imageSize="xs"
        />
      </TableCell>
      <TableCell className="max-w-[180px] min-w-0">
        <EntityLabel
          imageUrl={prod?.imageUrl}
          title={prod?.title}
          fallbackLabel={sku.prodName}
          imageSize="xs"
        />
      </TableCell>
      <TableCell className="max-w-[140px] min-w-0">
        <ListTableTruncate
          title={sku.artikul || "—"}
          className="max-w-[140px]"
        />
      </TableCell>
      <TableCell>
        {sku.isInvalid === true ? (
          <Badge variant="destructive">Невалідний</Badge>
        ) : (
          "—"
        )}
      </TableCell>
    </TableRow>
  );
}
