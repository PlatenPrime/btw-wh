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
import type { ZoneDto } from "@/modules/zones/api/types";
import { ZoneTableRow } from "./ZoneTableRow";

interface ZonesTableProps {
  zones: ZoneDto[];
  onEdit?: (zone: ZoneDto) => void;
  onDelete?: (zone: ZoneDto) => void;
}

export function ZonesTable({ zones, onEdit, onDelete }: ZonesTableProps) {
  return (
    <SurfaceSection className="p-2">
      <ListTableShell>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Назва</TableHead>
              <TableHead>Штрихкод</TableHead>
              <TableHead>Сектор</TableHead>
              <TableHead className={listTableActionHead}>Дія</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {zones.map((zone) => (
              <ZoneTableRow
                key={zone._id}
                zone={zone}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </TableBody>
        </Table>
      </ListTableShell>
    </SurfaceSection>
  );
}
