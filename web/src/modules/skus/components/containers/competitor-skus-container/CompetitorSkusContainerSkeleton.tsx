import { Skeleton } from "@/components/ui/skeleton";
import { useListViewMode } from "@/hooks/useListViewMode";
import { SkusGridSkeleton } from "@/modules/skus/components/lists/skus-grid";
import { SkusTableSkeleton } from "@/modules/skus/components/tables/skus-table";

export function CompetitorSkusContainerSkeleton() {
  const { viewMode } = useListViewMode("skus");

  return (
    <div className="grid gap-2">
      <Skeleton className="h-12" />
      {viewMode === "table" ? (
        <SkusTableSkeleton />
      ) : (
        <SkusGridSkeleton count={10} />
      )}
    </div>
  );
}
