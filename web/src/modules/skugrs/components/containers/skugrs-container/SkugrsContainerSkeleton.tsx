import { Skeleton } from "@/components/ui/skeleton";
import { useListViewMode } from "@/hooks/useListViewMode";
import { SkugrsGridSkeleton } from "@/modules/skugrs/components/lists/skugrs-grid";
import { SkugrsTableSkeleton } from "@/modules/skugrs/components/tables/skugrs-table";

export function SkugrsContainerSkeleton() {
  const { viewMode } = useListViewMode("skugrs");

  return (
    <div className="grid gap-2">
      <Skeleton className="h-12" />
      {viewMode === "table" ? (
        <SkugrsTableSkeleton />
      ) : (
        <SkugrsGridSkeleton count={10} />
      )}
    </div>
  );
}
