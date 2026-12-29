import { Skeleton } from "@/components/ui/skeleton";
import { useListViewMode } from "@/hooks/useListViewMode";
import { DefsStatsSkeleton } from "@/modules/defs/components/elements/defs-stats/DefsStatsSkeleton";
import { DefsGridSkeleton } from "@/modules/defs/components/lists/defs-grid/DefsGridSkeleton";
import { DefsTableSkeleton } from "@/modules/defs/components/tables/defs-table";

export function DefsContainerSkeleton() {
  const { viewMode } = useListViewMode("defs");

  return (
    <div className="grid gap-2">
      <DefsStatsSkeleton />
      <div className="flex justify-end">
        <Skeleton className="h-8 w-16" />
      </div>
      {viewMode === "table" ? <DefsTableSkeleton /> : <DefsGridSkeleton />}
    </div>
  );
}
