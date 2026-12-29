import { SurfaceSection } from "@/components/shared/layout";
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
import type { BoxDto } from "@/modules/boxes/api/types";
import { BoxTableRow } from "./BoxTableRow";

interface BoxesTableProps {
  boxes: BoxDto[];
}

export function BoxesTable({ boxes }: BoxesTableProps) {
  return (
    <SurfaceSection className="p-2">
      <ListTableShell>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">Фото</TableHead>
              <TableHead>Артикул</TableHead>
              <TableHead>Назва</TableHead>
              <TableHead>Штрихкоди</TableHead>
              <TableHead>Фасовки</TableHead>
              <TableHead className={listTableActionHead}>Дія</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {boxes.map((box) => (
              <BoxTableRow key={box._id} box={box} />
            ))}
          </TableBody>
        </Table>
      </ListTableShell>
    </SurfaceSection>
  );
}
