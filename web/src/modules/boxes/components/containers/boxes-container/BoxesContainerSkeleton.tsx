import { Skeleton } from "@/components/ui/skeleton";
import { useListViewMode } from "@/hooks/useListViewMode";
import { BoxesGridSkeleton } from "@/modules/boxes/components/lists/boxes-grid";
import { BoxesTableSkeleton } from "@/modules/boxes/components/tables/boxes-table";

export function BoxesContainerSkeleton() {
  const { viewMode } = useListViewMode("boxes");

  return (
    <div className="grid gap-2">
      <Skeleton className="h-12" />
      {viewMode === "table" ? (
        <BoxesTableSkeleton />
      ) : (
        <BoxesGridSkeleton count={8} />
      )}
    </div>
  );
}
