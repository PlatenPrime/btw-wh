import type { KonkDto } from "@/modules/konks/api/types";
import type { ProdDto } from "@/modules/prods/api/types";
import type { SkuDto } from "@/modules/skus/api/types";
import { SkuTableRowView } from "./SkuTableRowView";

interface SkuTableRowProps {
  sku: SkuDto;
  konk: KonkDto | undefined;
  prod: ProdDto | undefined;
}

export function SkuTableRow({ sku, konk, prod }: SkuTableRowProps) {
  return <SkuTableRowView sku={sku} konk={konk} prod={prod} />;
}
