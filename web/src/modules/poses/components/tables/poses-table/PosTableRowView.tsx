import {
  ListTableTruncate,
  listTableActionCell,
  listTableNumberCell,
} from "@/components/shared/tables";
import { TableCell, TableRow } from "@/components/ui/table";
import { sklads, type ISklads } from "@/constants/sklad";
import { ArtDialogImage } from "@/modules/arts/components/dialogs/art-dialog-image/ArtDialogImage";
import type { IPos } from "@/modules/poses/api/types";
import { PosCardActions } from "@/modules/poses/components/cards/pos-in-pallet-card/components/pos-card-actions/PosCardActions";
import { Link } from "react-router";

const NUMBER_FORMAT = new Intl.NumberFormat("uk-UA");

interface PosTableRowViewProps {
  pos: IPos;
}

export function PosTableRowView({ pos }: PosTableRowViewProps) {
  const name = pos.nameukr ? pos.nameukr.slice(10) : pos.artikul;
  const skladLabel = sklads[pos.sklad as keyof ISklads] || pos.sklad;

  return (
    <TableRow>
      <TableCell className="w-12">
        <ArtDialogImage artikul={pos.artikul} imageClassName="size-10" />
      </TableCell>
      <TableCell>
        <Link
          to={`/arts/${pos.artikul}`}
          title={pos.artikul}
          className="font-medium hover:underline"
        >
          {pos.artikul}
        </Link>
      </TableCell>
      <TableCell className="max-w-[280px] min-w-0">
        <ListTableTruncate title={name} className="max-w-[280px]" />
      </TableCell>
      <TableCell>
        <ListTableTruncate title={skladLabel} className="max-w-[140px]" />
      </TableCell>
      <TableCell className={listTableNumberCell}>
        {NUMBER_FORMAT.format(pos.boxes || 0)}
      </TableCell>
      <TableCell className={listTableNumberCell}>
        {NUMBER_FORMAT.format(pos.quant || 0)}
      </TableCell>
      <TableCell className={listTableActionCell}>
        <div className="flex justify-center">
          <PosCardActions pos={pos} onSuccess={() => {}} />
        </div>
      </TableCell>
    </TableRow>
  );
}
