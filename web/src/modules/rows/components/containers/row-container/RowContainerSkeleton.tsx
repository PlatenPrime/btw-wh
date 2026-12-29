import { Skeleton } from "@/components/ui/skeleton";
import { useListViewMode } from "@/hooks/useListViewMode";
import { PalletsListSkeleton } from "@/modules/pallets/components/lists/pallets-list/PalletsListSkeleton";
import { PalletsTableSkeleton } from "@/modules/pallets/components/tables/pallets-table";

export function RowContainerSkeleton() {
  const { viewMode } = useListViewMode("pallets");

  return (
    <div className="grid gap-2">
      <div className="flex justify-end">
        <Skeleton className="h-8 w-16" />
      </div>
      {viewMode === "table" ? (
        <PalletsTableSkeleton />
      ) : (
        <PalletsListSkeleton />
      )}
    </div>
  );
}
