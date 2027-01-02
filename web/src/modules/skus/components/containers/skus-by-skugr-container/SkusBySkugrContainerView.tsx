import { PaginationControls } from "@/components/shared/controls";
import type { KonkDto } from "@/modules/konks/api/types";
import type { ProdDto } from "@/modules/prods/api/types";
import type { SkusResponseDto } from "@/modules/skus/api/types";
import { SkusGrid } from "@/modules/skus/components/lists/skus-grid";
import { SkusTable } from "@/modules/skus/components/tables/skus-table";
import type { ListViewMode } from "@/types/list-view-mode";

export interface SkusBySkugrContainerViewProps {
  data: SkusResponseDto;
  konk: KonkDto | undefined;
  prods: ProdDto[];
  viewMode: ListViewMode;
  onPageChange: (page: number) => void;
}

export function SkusBySkugrContainerView({
  data,
  konk,
  prods,
  viewMode,
  onPageChange,
}: SkusBySkugrContainerViewProps) {
  return (
    <div className="grid gap-2">
      <PaginationControls
        currentPage={data.pagination.page}
        totalPages={data.pagination.totalPages}
        total={data.pagination.total}
        onPageChange={onPageChange}
      />
      {viewMode === "table" ? (
        <SkusTable skus={data.data} konk={konk} prods={prods} />
      ) : (
        <SkusGrid skus={data.data} konk={konk} prods={prods} />
      )}
    </div>
  );
}
