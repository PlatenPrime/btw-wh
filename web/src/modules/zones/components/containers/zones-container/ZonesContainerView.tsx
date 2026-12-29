import { PaginationControls } from "@/components/shared/controls";
import type { ZoneDto, ZonesResponseDto } from "@/modules/zones/api/types";
import { ZonesGrid } from "@/modules/zones/components/lists/zones-grid";
import { ZonesTable } from "@/modules/zones/components/tables/zones-table";
import type { ListViewMode } from "@/types/list-view-mode";

interface ZonesContainerViewProps {
  data: ZonesResponseDto;
  viewMode: ListViewMode;
  onEdit?: (zone: ZoneDto) => void;
  onDelete?: (zone: ZoneDto) => void;
  onPageChange?: (page: number) => void;
}

export function ZonesContainerView({
  data,
  viewMode,
  onEdit,
  onDelete,
  onPageChange,
}: ZonesContainerViewProps) {
  return (
    <div className="grid gap-2">
      <PaginationControls
        currentPage={data.pagination.page}
        totalPages={data.pagination.totalPages}
        total={data.pagination.total}
        onPageChange={onPageChange || (() => {})}
      />
      {viewMode === "table" ? (
        <ZonesTable zones={data.data} onEdit={onEdit} onDelete={onDelete} />
      ) : (
        <ZonesGrid zones={data.data} onEdit={onEdit} onDelete={onDelete} />
      )}
    </div>
  );
}
