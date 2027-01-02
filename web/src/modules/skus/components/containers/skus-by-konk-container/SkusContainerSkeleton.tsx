import { Skeleton } from "@/components/ui/skeleton";
import { useListViewMode } from "@/hooks/useListViewMode";
import { SkusGridSkeleton } from "@/modules/skus/components/lists/skus-grid";
import { SkusTableSkeleton } from "@/modules/skus/components/tables/skus-table";

interface SkusContainerSkeletonProps {
  persistView?: boolean;
}

export function SkusContainerSkeleton({
  persistView = true,
}: SkusContainerSkeletonProps) {
  const { viewMode } = useListViewMode("skus");
  const resolvedViewMode = persistView ? viewMode : "grid";

  return (
    <div className="grid gap-2">
      <Skeleton className="h-12" />
      {resolvedViewMode === "table" ? (
        <SkusTableSkeleton />
      ) : (
        <SkusGridSkeleton count={10} />
      )}
    </div>
  );
}
