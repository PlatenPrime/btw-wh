import { ListTableShell } from "@/components/shared/tables";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ArtDto } from "@/modules/arts/api/types/dto";
import { ArtTableRowView } from "./ArtTableRowView";

interface ArtsTableProps {
  arts: ArtDto[] | undefined;
}

export function ArtsTable({ arts }: ArtsTableProps) {
  if (!arts || arts.length === 0) {
    return (
      <div className="text-muted-foreground text-center">
        Немає даних для відображення
      </div>
    );
  }

  return (
    <ListTableShell>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">Фото</TableHead>
            <TableHead>Артикул</TableHead>
            <TableHead>Назва</TableHead>
            <TableHead>Зона</TableHead>
            <TableHead>Виробник</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {arts.map((art) => (
            <ArtTableRowView key={art._id} art={art} />
          ))}
        </TableBody>
      </Table>
    </ListTableShell>
  );
}
