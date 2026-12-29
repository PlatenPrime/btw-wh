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
import type { PalletShortDto } from "@/modules/pallets/api/types";
import { PalletsListEmpty } from "@/modules/pallets/components/lists/pallets-list/PalletsListEmpty";
import { PalletTableRowView } from "./PalletTableRowView";

interface PalletsTableProps {
  pallets: PalletShortDto[];
  rowId: string;
}

export function PalletsTable({ pallets, rowId }: PalletsTableProps) {
  if (!pallets.length) {
    return <PalletsListEmpty />;
  }

  return (
    <SurfaceSection className="p-2">
      <ListTableShell>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Назва</TableHead>
              <TableHead>Сектор</TableHead>
              <TableHead>Порожня</TableHead>
              <TableHead>Дефіцит</TableHead>
              <TableHead>Група</TableHead>
              <TableHead className={listTableActionHead}>Дія</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pallets.map((pallet) => (
              <PalletTableRowView
                key={pallet._id}
                pallet={pallet}
                rowId={rowId}
              />
            ))}
          </TableBody>
        </Table>
      </ListTableShell>
    </SurfaceSection>
  );
}
