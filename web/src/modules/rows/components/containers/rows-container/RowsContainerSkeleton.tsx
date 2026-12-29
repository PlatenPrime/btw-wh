import { SurfaceSection } from "@/components/shared/layout";
import { Skeleton } from "@/components/ui/skeleton";
import { useListViewMode } from "@/hooks/useListViewMode";
import { RowsGridSkeleton } from "@/modules/rows/components/lists/rows-grid/RowsGridSkeleton";
import { RowsTableSkeleton } from "@/modules/rows/components/tables/rows-table";

export function RowsContainerSkeleton() {
  const { viewMode } = useListViewMode("rows");

  return (
    <div className="grid gap-2">
      <div className="flex justify-end">
        <Skeleton className="h-8 w-16" />
      </div>
      <SurfaceSection className={viewMode === "table" ? "p-2" : undefined}>
        {viewMode === "table" ? <RowsTableSkeleton /> : <RowsGridSkeleton />}
      </SurfaceSection>
    </div>
  );
}
