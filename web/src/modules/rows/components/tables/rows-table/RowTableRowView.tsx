import {
  ListTableTruncate,
  listTableActionCell,
  listTableNumberCell,
} from "@/components/shared/tables";
import { TableCell, TableRow } from "@/components/ui/table";
import type { RowDto } from "@/modules/rows/api/types/dto";
import { RowCardActions } from "@/modules/rows/components/cards/rows-grid-card/row-card-arctions/RowCardActions";
import { Link } from "react-router";

const COUNT_FORMAT = new Intl.NumberFormat("uk-UA");

interface RowTableRowViewProps {
  row: RowDto;
}

export function RowTableRowView({ row }: RowTableRowViewProps) {
  return (
    <TableRow>
      <TableCell className="max-w-[280px] min-w-0">
        <Link
          to={`/wh/rows/${row.title}`}
          title={row.title}
          className="hover:underline"
        >
          <ListTableTruncate
            title={row.title}
            className="max-w-[280px] font-medium"
          />
        </Link>
      </TableCell>
      <TableCell className={listTableNumberCell}>
        {COUNT_FORMAT.format(row.pallets.length)}
      </TableCell>
      <TableCell className={listTableActionCell}>
        <div className="flex justify-center">
          <RowCardActions row={row} />
        </div>
      </TableCell>
    </TableRow>
  );
}
