import { CardActionsMenu } from "@/components/shared/actions/card-actions";
import type { CardAction } from "@/components/shared/actions/card-actions";
import {
  ListTableTruncate,
  listTableActionCell,
  listTableNumberCell,
} from "@/components/shared/tables";
import { TableCell, TableRow } from "@/components/ui/table";
import { ArtDialogImage } from "@/modules/arts/components/dialogs/art-dialog-image/ArtDialogImage";
import type { BoxDto } from "@/modules/boxes/api/types";
import { formatBoxCount } from "@/modules/boxes/utils/format-box-count";
import type { ReactNode } from "react";
import { Link } from "react-router";

interface BoxTableRowViewProps {
  box: BoxDto;
  artName?: string;
  actions: CardAction[];
  dialogs?: ReactNode;
}

export function BoxTableRowView({
  box,
  artName,
  actions,
  dialogs,
}: BoxTableRowViewProps) {
  return (
    <TableRow>
      <TableCell className="w-12">
        <ArtDialogImage
          artikul={box.artikul}
          imageClassName="size-10 rounded-md border border-border"
        />
      </TableCell>
      <TableCell>
        <Link
          to={`/wh/boxes/${box._id}`}
          title={box.artikul}
          className="font-medium hover:underline"
        >
          {box.artikul}
        </Link>
      </TableCell>
      <TableCell className="max-w-[280px] min-w-0">
        <ListTableTruncate title={artName || "—"} className="max-w-[280px]" />
      </TableCell>
      <TableCell className={listTableNumberCell}>
        {formatBoxCount(box.barcodes.length)}
      </TableCell>
      <TableCell className={listTableNumberCell}>
        {formatBoxCount(box.quants.length)}
      </TableCell>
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
        {dialogs}
      </TableCell>
    </TableRow>
  );
}
