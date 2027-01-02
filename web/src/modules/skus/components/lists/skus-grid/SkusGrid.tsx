import { ContentRevealStagger } from "@/components/shared/motion";
import type { KonkDto } from "@/modules/konks/api/types";
import type { ProdDto } from "@/modules/prods/api/types";
import type { SkuDto } from "@/modules/skus/api/types";
import { SkuGridCard } from "@/modules/skus/components/cards/sku-grid-card";

interface SkusGridProps {
  skus: SkuDto[];
  /** Якщо задано `konks`, для кожної картки конкурент шукається по `sku.konkName`. */
  konk?: KonkDto | undefined;
  konks?: KonkDto[];
  prods: ProdDto[];
}

export function SkusGrid({ skus, konk, konks, prods }: SkusGridProps) {
  return (
    <ContentRevealStagger className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {skus.map((sku) => {
        const resolvedKonk =
          konks?.find((k) => k.name === sku.konkName) ?? konk;
        return (
          <SkuGridCard
            key={sku._id}
            sku={sku}
            konk={resolvedKonk}
            prods={prods}
          />
        );
      })}
    </ContentRevealStagger>
  );
}
