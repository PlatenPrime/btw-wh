import { ListTableShell } from "@/components/shared/tables";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { AskDto } from "@/modules/asks/api/types/dto";
import { AsksListEmpty } from "@/modules/asks/components/lists/asks-list/AsksListEmpty";
import { AskTableRow } from "./AskTableRow";

interface AsksTableProps {
  asks: AskDto[];
  selectedDate: Date;
}

export function AsksTable({ asks, selectedDate }: AsksTableProps) {
  if (asks.length === 0) {
    return <AsksListEmpty selectedDate={selectedDate} />;
  }

  return (
    <ListTableShell>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">Фото</TableHead>
            <TableHead>Артикул</TableHead>
            <TableHead>Назва</TableHead>
            <TableHead>Статус</TableHead>
            <TableHead>К-сть</TableHead>
            <TableHead>Коментар</TableHead>
            <TableHead>Хто</TableHead>
            <TableHead>Дата</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {asks.map((ask) => (
            <AskTableRow key={ask._id} ask={ask} />
          ))}
        </TableBody>
      </Table>
    </ListTableShell>
  );
}
