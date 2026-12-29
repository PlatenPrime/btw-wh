import { ListViewModeToggle } from "@/components/shared/controls";
import { PalletsList } from "@/modules/pallets/components/lists/pallets-list/PalletsList";
import { PalletsTable } from "@/modules/pallets/components/tables/pallets-table";
import type { RowDto } from "@/modules/rows/api/types/dto";
import type { ListViewMode } from "@/types/list-view-mode";

interface RowContainerViewProps {
  row: RowDto;
  viewMode: ListViewMode;
  onViewModeChange: (mode: ListViewMode) => void;
}

export function RowContainerView({
  row,
  viewMode,
  onViewModeChange,
}: RowContainerViewProps) {
  return (
    <div className="grid gap-2">
      <div className="flex justify-end">
        <ListViewModeToggle value={viewMode} onChange={onViewModeChange} />
      </div>
      {viewMode === "table" ? (
        <PalletsTable pallets={row.pallets} rowId={row._id} />
      ) : (
        <PalletsList pallets={row.pallets} rowId={row._id} />
      )}
    </div>
  );
}
