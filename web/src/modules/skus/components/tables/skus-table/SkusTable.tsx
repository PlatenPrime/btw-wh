import { ListTableShell } from "@/components/shared/tables";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { KonkDto } from "@/modules/konks/api/types";
import type { ProdDto } from "@/modules/prods/api/types";
import type { SkuDto } from "@/modules/skus/api/types";
import { useMemo } from "react";
import { SkuTableRow } from "./SkuTableRow";

interface SkusTableProps {
  skus: SkuDto[];
  /** Якщо задано `konks`, для кожного рядка конкурент шукається по `sku.konkName`. */
  konk?: KonkDto | undefined;
  konks?: KonkDto[];
  prods: ProdDto[];
}

export function SkusTable({ skus, konk, konks, prods }: SkusTableProps) {
  const konkByName = useMemo(
    () => new Map((konks ?? []).map((item) => [item.name, item])),
    [konks],
  );
  const prodByName = useMemo(
    () => new Map(prods.map((prod) => [prod.name, prod])),
    [prods],
  );

  return (
    <ListTableShell>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">Фото</TableHead>
            <TableHead>Назва</TableHead>
            <TableHead>Конкурент</TableHead>
            <TableHead>Виробник</TableHead>
            <TableHead>Артикул</TableHead>
            <TableHead>Невалідний</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {skus.map((sku) => (
            <SkuTableRow
              key={sku._id}
              sku={sku}
              konk={konkByName.get(sku.konkName) ?? konk}
              prod={prodByName.get(sku.prodName)}
            />
          ))}
        </TableBody>
      </Table>
    </ListTableShell>
  );
}
