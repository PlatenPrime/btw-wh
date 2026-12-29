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
import type { KonkDto } from "@/modules/konks/api/types";
import type { ProdDto } from "@/modules/prods/api/types";
import type { SkugrDto } from "@/modules/skugrs/api/types";
import { useMemo } from "react";
import { SkugrTableRow } from "./SkugrTableRow";

interface SkugrsTableProps {
  skugrs: SkugrDto[];
  konks: KonkDto[];
  prods: ProdDto[];
  onEdit?: (skugr: SkugrDto) => void;
}

export function SkugrsTable({
  skugrs,
  konks,
  prods,
  onEdit,
}: SkugrsTableProps) {
  const konkByName = useMemo(
    () => new Map(konks.map((konk) => [konk.name, konk])),
    [konks],
  );
  const prodByName = useMemo(
    () => new Map(prods.map((prod) => [prod.name, prod])),
    [prods],
  );

  return (
    <SurfaceSection className="p-2">
      <ListTableShell>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Назва</TableHead>
              <TableHead>Конкурент</TableHead>
              <TableHead>Виробник</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Зріз</TableHead>
              <TableHead className={listTableActionHead}>Дія</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {skugrs.map((skugr) => (
              <SkugrTableRow
                key={skugr._id}
                skugr={skugr}
                konk={konkByName.get(skugr.konkName)}
                prod={prodByName.get(skugr.prodName)}
                onEdit={onEdit}
              />
            ))}
          </TableBody>
        </Table>
      </ListTableShell>
    </SurfaceSection>
  );
}
