import { DateNavigationSkeleton } from "@/components/shared/date/date-navigation/DateNavigationSkeleton";
import { SurfaceSection } from "@/components/shared/layout";
import { Skeleton } from "@/components/ui/skeleton";
import { useListViewMode } from "@/hooks/useListViewMode";
import { AsksListSkeleton } from "@/modules/asks/components/lists/asks-list/AsksListSkeleton";
import { AsksTableSkeleton } from "@/modules/asks/components/tables/asks-table";

export function AsksContainerSkeleton() {
  const { viewMode } = useListViewMode("asks");

  return (
    <main className="grid gap-2">
      <SurfaceSection className="grid gap-2 lg:grid-cols-2">
        <DateNavigationSkeleton />
        <div className="flex w-full items-center justify-end gap-2">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-8 w-16" />
        </div>
      </SurfaceSection>
      <SurfaceSection>
        {viewMode === "table" ? <AsksTableSkeleton /> : <AsksListSkeleton />}
      </SurfaceSection>
    </main>
  );
}
