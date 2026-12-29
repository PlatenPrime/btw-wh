import { ListViewModeToggle } from "@/components/shared/controls";
import { SurfaceSection } from "@/components/shared/layout";
import type { RowDto } from "@/modules/rows/api/types/dto";
import { RowsGrid } from "@/modules/rows/components/lists/rows-grid/RowsGrid";
import { RowsTable } from "@/modules/rows/components/tables/rows-table";
import type { ListViewMode } from "@/types/list-view-mode";

interface RowsContainerViewProps {
  data: RowDto[];
  viewMode: ListViewMode;
  onViewModeChange: (mode: ListViewMode) => void;
}

export function RowsContainerView({
  data,
  viewMode,
  onViewModeChange,
}: RowsContainerViewProps) {
  return (
    <div className="grid gap-2">
      <div className="flex justify-end">
        <ListViewModeToggle value={viewMode} onChange={onViewModeChange} />
      </div>
      <SurfaceSection className={viewMode === "table" ? "p-2" : undefined}>
        {viewMode === "table" ? (
          <RowsTable rows={data} />
        ) : (
          <RowsGrid rows={data} />
        )}
      </SurfaceSection>
    </div>
  );
}
