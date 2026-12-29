import {
  ListTableTruncate,
  listTableNumberCell,
} from "@/components/shared/tables";
import { TableCell, TableRow } from "@/components/ui/table";
import { ArtDialogImage } from "@/modules/arts/components/dialogs/art-dialog-image/ArtDialogImage";
import type { DeficitItem } from "@/modules/defs/api/types/dto";
import { DefCardAskBid } from "@/modules/defs/components/cards/def-card/components/DefCardAskBid";
import { DefCardIndicator } from "@/modules/defs/components/cards/def-card/components/DefCardIndicator";
import { DefAskButton } from "@/modules/defs/components/elements/def-ask-button/DefAskButton";
import { Link } from "react-router";

const NUMBER_FORMAT = new Intl.NumberFormat("uk-UA");

interface DefTableRowViewProps {
  artikul: string;
  defItem: DeficitItem;
}

export function DefTableRowView({ artikul, defItem }: DefTableRowViewProps) {
  const name = defItem.nameukr ? defItem.nameukr.slice(10) : artikul;
  const statusLabel =
    defItem.status === "critical" ? "Критичний" : "Лімітований";

  return (
    <TableRow>
      <TableCell className="w-12">
        <ArtDialogImage artikul={artikul} imageClassName="size-10" />
      </TableCell>
      <TableCell>
        <Link
          to={`/arts/${artikul}`}
          title={artikul}
          className="font-medium hover:underline"
        >
          {artikul}
        </Link>
      </TableCell>
      <TableCell className="max-w-[280px] min-w-0">
        <ListTableTruncate title={name} className="max-w-[280px]" />
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <DefCardIndicator defItem={defItem} />
          <span>{statusLabel}</span>
        </div>
      </TableCell>
      <TableCell className={listTableNumberCell}>
        {NUMBER_FORMAT.format(defItem.quant)}
      </TableCell>
      <TableCell className={listTableNumberCell}>
        {NUMBER_FORMAT.format(defItem.sharikQuant)}
      </TableCell>
      <TableCell className={listTableNumberCell}>
        {NUMBER_FORMAT.format(defItem.difQuant)}
      </TableCell>
      <TableCell className={listTableNumberCell}>
        {NUMBER_FORMAT.format(defItem.defLimit)}
      </TableCell>
      <TableCell className="text-center">
        <div className="flex justify-center">
          {defItem.existingAsk ? (
            <DefCardAskBid ask={defItem.existingAsk} />
          ) : (
            <DefAskButton artikul={artikul} existingAsk={defItem.existingAsk} />
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}
