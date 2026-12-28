import { Skeleton } from "@/components/ui/skeleton";
import { BoxesGridSkeleton } from "@/modules/boxes/components/lists/boxes-grid";

export function BoxesContainerSkeleton() {
  return (
    <div className="grid gap-2">
      <Skeleton className="h-12" />
      <BoxesGridSkeleton count={8} />
    </div>
  );
}
