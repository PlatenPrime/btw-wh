import {
  ListTableTruncate,
  listTableActionCell,
} from "@/components/shared/tables";
import { TableCell, TableRow } from "@/components/ui/table";
import type { PalletShortDto } from "@/modules/pallets/api/types";
import { PalletCardActions } from "@/modules/pallets/components/cards/pallet-in-row-card/PalletCardActions";
import { Link } from "react-router";

interface PalletTableRowViewProps {
  pallet: PalletShortDto;
  rowId: string;
}

export function PalletTableRowView({ pallet, rowId }: PalletTableRowViewProps) {
  const groupTitle = pallet.palgrTitle || "—";

  return (
    <TableRow>
      <TableCell className="max-w-[240px] min-w-0">
        <Link
          to={`/wh/pallets/${pallet.title}`}
          title={pallet.title}
          className="hover:underline"
        >
          <ListTableTruncate
            title={pallet.title}
            className="max-w-[240px] font-medium"
          />
        </Link>
      </TableCell>
      <TableCell className="tabular-nums">{pallet.sector ?? "Немає"}</TableCell>
      <TableCell>{pallet.isEmpty ? "Так" : "Ні"}</TableCell>
      <TableCell>{pallet.isDef ? "Так" : "Ні"}</TableCell>
      <TableCell className="max-w-[180px] min-w-0">
        {pallet.palgrId && pallet.palgrTitle ? (
          <Link
            to={`/wh/pallet-groups/${pallet.palgrId}`}
            title={pallet.palgrTitle}
            className="hover:underline"
          >
            <ListTableTruncate
              title={pallet.palgrTitle}
              className="max-w-[180px]"
            />
          </Link>
        ) : (
          groupTitle
        )}
      </TableCell>
      <TableCell className={listTableActionCell}>
        <div className="flex justify-center">
          <PalletCardActions pallet={pallet} rowId={rowId} />
        </div>
      </TableCell>
    </TableRow>
  );
}
