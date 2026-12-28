import { SurfaceSection } from "@/components/shared/layout";
import { BoxCardSkeleton } from "@/modules/boxes/components/cards/box-card";

interface BoxesGridSkeletonProps {
  count?: number;
}

export function BoxesGridSkeleton({ count = 8 }: BoxesGridSkeletonProps) {
  return (
    <SurfaceSection className="grid grid-cols-1 gap-2 p-2 lg:grid-cols-2">
      {Array.from({ length: count }).map((_, index) => (
        <BoxCardSkeleton key={index} />
      ))}
    </SurfaceSection>
  );
}
