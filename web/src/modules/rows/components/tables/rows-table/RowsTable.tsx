import {
  ListTableShell,
  listTableActionHead,
} from "@/components/shared/tables";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { RowDto } from "@/modules/rows/api/types/dto";
import { RowTableRowView } from "./RowTableRowView";

interface RowsTableProps {
  rows: RowDto[];
}

export function RowsTable({ rows }: RowsTableProps) {
  return (
    <ListTableShell>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Назва</TableHead>
            <TableHead>Палети</TableHead>
            <TableHead className={listTableActionHead}>Дія</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <RowTableRowView key={row._id} row={row} />
          ))}
        </TableBody>
      </Table>
    </ListTableShell>
  );
}
