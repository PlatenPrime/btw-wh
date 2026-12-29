import { PaginationControls } from "@/components/shared/controls";
import type { BoxesResponseDto } from "@/modules/boxes/api/types";
import { BoxesGrid } from "@/modules/boxes/components/lists/boxes-grid";
import { BoxesTable } from "@/modules/boxes/components/tables/boxes-table";
import type { ListViewMode } from "@/types/list-view-mode";

interface BoxesContainerViewProps {
  data: BoxesResponseDto;
  viewMode: ListViewMode;
  onPageChange: (page: number) => void;
}

export function BoxesContainerView({
  data,
  viewMode,
  onPageChange,
}: BoxesContainerViewProps) {
  return (
    <div className="grid gap-2">
      <PaginationControls
        currentPage={data.pagination.page}
        totalPages={data.pagination.totalPages}
        total={data.pagination.total}
        onPageChange={onPageChange}
      />
      {viewMode === "table" ? (
        <BoxesTable boxes={data.data} />
      ) : (
        <BoxesGrid boxes={data.data} />
      )}
    </div>
  );
}
