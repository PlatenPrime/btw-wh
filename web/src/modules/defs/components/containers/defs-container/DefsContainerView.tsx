import { ListViewModeToggle } from "@/components/shared/controls";
import type { Def } from "@/modules/defs/api/types/dto";
import { DefsStats } from "@/modules/defs/components/elements/defs-stats/DefsStats";
import type { DeficitFilter } from "@/modules/defs/components/elements/defs-stats/DefsStatsView";
import { DefsGrid } from "@/modules/defs/components/lists/defs-grid/DefsGrid";
import { DefsTable } from "@/modules/defs/components/tables/defs-table";
import type { ListViewMode } from "@/types/list-view-mode";
import { useState } from "react";

interface DefsContainerViewProps {
  defsData: Def;
  viewMode: ListViewMode;
  onViewModeChange: (mode: ListViewMode) => void;
}

export function DefsContainerView({
  defsData,
  viewMode,
  onViewModeChange,
}: DefsContainerViewProps) {
  const [activeFilter, setActiveFilter] = useState<DeficitFilter>("all");

  return (
    <div className="grid gap-2">
      <DefsStats defsData={defsData} onFilterChange={setActiveFilter} />
      <div className="flex justify-end">
        <ListViewModeToggle value={viewMode} onChange={onViewModeChange} />
      </div>
      {viewMode === "table" ? (
        <DefsTable defsData={defsData} filter={activeFilter} />
      ) : (
        <DefsGrid defsData={defsData} filter={activeFilter} />
      )}
    </div>
  );
}
