import { CardActionsMenu } from "@/components/shared/actions/card-actions";
import type { CardAction } from "@/components/shared/actions/card-actions";
import { EntityLabel } from "@/components/shared/entities/entity-label";
import {
  ListTableTruncate,
  listTableActionCell,
  listTableNumberCell,
} from "@/components/shared/tables";
import { TableCell, TableRow } from "@/components/ui/table";
import type { KonkDto } from "@/modules/konks/api/types";
import type { ProdDto } from "@/modules/prods/api/types";
import type { SkugrDto } from "@/modules/skugrs/api/types";
import { Link } from "react-router";

const SKU_COUNT_FORMAT = new Intl.NumberFormat("uk-UA");

interface SkugrTableRowViewProps {
  skugr: SkugrDto;
  konk: KonkDto | undefined;
  prod: ProdDto | undefined;
  actions: CardAction[];
}

export function SkugrTableRowView({
  skugr,
  konk,
  prod,
  actions,
}: SkugrTableRowViewProps) {
  const skuCount = skugr.skus?.length ?? 0;
  const skuCountLabel = SKU_COUNT_FORMAT.format(skuCount);

  return (
    <TableRow>
      <TableCell className="max-w-[320px] min-w-0">
        <Link
          to={`/sku/skugrs/${skugr._id}`}
          title={skugr.title}
          className="hover:underline"
        >
          <ListTableTruncate
            title={skugr.title}
            className="max-w-[320px] font-medium"
          />
        </Link>
      </TableCell>
      <TableCell className="max-w-[200px] min-w-0">
        <EntityLabel
          imageUrl={konk?.imageUrl}
          title={konk?.title}
          fallbackLabel={skugr.konkName}
          imageSize="xs"
        />
      </TableCell>
      <TableCell className="max-w-[200px] min-w-0">
        <EntityLabel
          imageUrl={prod?.imageUrl}
          title={prod?.title}
          fallbackLabel={skugr.prodName}
          imageSize="xs"
        />
      </TableCell>
      <TableCell className={listTableNumberCell}>{skuCountLabel}</TableCell>
      <TableCell>{skugr.isSliced ? "Так" : "Ні"}</TableCell>
      <TableCell className={listTableActionCell}>
        {actions.length > 0 ? (
          <div className="flex justify-center">
            <CardActionsMenu
              actions={actions}
              orientation="horizontal"
              size="sm"
              align="end"
            />
          </div>
        ) : null}
      </TableCell>
    </TableRow>
  );
}
