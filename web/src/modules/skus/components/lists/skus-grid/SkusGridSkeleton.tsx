import { SurfaceSection } from "@/components/shared/layout";
import { SkuGridCardSkeleton } from "@/modules/skus/components/cards/sku-grid-card";

interface SkusGridSkeletonProps {
  count?: number;
}

export function SkusGridSkeleton({ count = 10 }: SkusGridSkeletonProps) {
  return (
    <SurfaceSection className="grid grid-cols-2 gap-3 p-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {Array.from({ length: count }).map((_, index) => (
        <SkuGridCardSkeleton key={index} />
      ))}
    </SurfaceSection>
  );
}
