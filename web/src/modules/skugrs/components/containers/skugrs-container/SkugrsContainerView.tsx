import { PaginationControls } from "@/components/shared/controls";
import type { KonkDto } from "@/modules/konks/api/types";
import type { ProdDto } from "@/modules/prods/api/types";
import type { SkugrDto, SkugrsResponseDto } from "@/modules/skugrs/api/types";
import { SkugrsGrid } from "@/modules/skugrs/components/lists/skugrs-grid";
import { SkugrsTable } from "@/modules/skugrs/components/tables/skugrs-table";
import type { ListViewMode } from "@/types/list-view-mode";

interface SkugrsContainerViewProps {
  data: SkugrsResponseDto;
  konks: KonkDto[];
  prods: ProdDto[];
  viewMode: ListViewMode;
  onPageChange: (page: number) => void;
  onEdit?: (skugr: SkugrDto) => void;
}

export function SkugrsContainerView({
  data,
  konks,
  prods,
  viewMode,
  onPageChange,
  onEdit,
}: SkugrsContainerViewProps) {
  return (
    <div className="grid gap-2">
      <PaginationControls
        currentPage={data.pagination.page}
        totalPages={data.pagination.totalPages}
        total={data.pagination.total}
        onPageChange={onPageChange}
      />
      {viewMode === "table" ? (
        <SkugrsTable
          skugrs={data.data}
          konks={konks}
          prods={prods}
          onEdit={onEdit}
        />
      ) : (
        <SkugrsGrid
          skugrs={data.data}
          konks={konks}
          prods={prods}
          onEdit={onEdit}
        />
      )}
    </div>
  );
}
