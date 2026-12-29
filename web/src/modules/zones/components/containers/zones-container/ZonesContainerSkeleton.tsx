import { Skeleton } from "@/components/ui/skeleton";
import { useListViewMode } from "@/hooks/useListViewMode";
import { ZonesGridSkeleton } from "@/modules/zones/components/lists/zones-grid";
import { ZonesTableSkeleton } from "@/modules/zones/components/tables/zones-table";

export function ZonesContainerSkeleton() {
  const { viewMode } = useListViewMode("zones");

  return (
    <div className="grid gap-2">
      <Skeleton className="h-12" />
      {viewMode === "table" ? (
        <ZonesTableSkeleton />
      ) : (
        <ZonesGridSkeleton count={20} />
      )}
    </div>
  );
}
