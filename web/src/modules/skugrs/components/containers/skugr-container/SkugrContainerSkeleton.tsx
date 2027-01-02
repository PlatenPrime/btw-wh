import { SurfaceSection } from "@/components/shared/layout";
import { SearchFiltersLayout } from "@/components/shared/search/search-filters-layout";
import { Skeleton } from "@/components/ui/skeleton";
import { SkugrDetailCardSkeleton } from "@/modules/skugrs/components/cards/skugr-detail-card/SkugrDetailCardSkeleton";
import { SkugrChartsSectionSkeleton } from "@/modules/skugrs/components/charts/skugr-charts-section";
import { SkusContainerSkeleton } from "@/modules/skus/components/containers/skus-by-konk-container/SkusContainerSkeleton";

export function SkugrContainerSkeleton() {
  return (
    <div className="grid gap-4">
      <SkugrDetailCardSkeleton />
      <SkugrChartsSectionSkeleton />
      <SurfaceSection className="grid gap-2">
        <Skeleton className="h-7 w-48" />
        <SearchFiltersLayout
          searchSlot={<Skeleton className="h-9 w-full" />}
          filtersSlot={
            <div className="flex flex-wrap gap-2">
              <Skeleton className="h-9 w-28" />
              <Skeleton className="h-9 w-[4.5rem]" />
            </div>
          }
        />
        <SkusContainerSkeleton />
      </SurfaceSection>
    </div>
  );
}
