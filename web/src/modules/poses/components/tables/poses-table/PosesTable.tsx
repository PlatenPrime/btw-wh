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
import type { IPos } from "@/modules/poses/api/types";
import { PosTableRowView } from "./PosTableRowView";

interface PosesTableProps {
  poses: IPos[];
}

export function PosesTable({ poses }: PosesTableProps) {
  return (
    <ListTableShell>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">Фото</TableHead>
            <TableHead>Артикул</TableHead>
            <TableHead>Назва</TableHead>
            <TableHead>Склад</TableHead>
            <TableHead>Коробки</TableHead>
            <TableHead>К-сть</TableHead>
            <TableHead className={listTableActionHead}>Дія</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {poses.map((pos) => (
            <PosTableRowView key={pos._id} pos={pos} />
          ))}
        </TableBody>
      </Table>
    </ListTableShell>
  );
}
