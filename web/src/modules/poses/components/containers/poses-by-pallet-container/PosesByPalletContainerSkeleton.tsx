import { SurfaceSection } from "@/components/shared/layout";
import { useListViewMode } from "@/hooks/useListViewMode";
import { PosInPalletCardSkeleton } from "@/modules/poses/components/cards/pos-in-pallet-card/PosInPalletCardSkeleton";
import { PosesTableSkeleton } from "@/modules/poses/components/tables/poses-table";

export function PosesByPalletContainerSkeleton() {
  const { viewMode } = useListViewMode("poses");

  if (viewMode === "table") {
    return (
      <SurfaceSection className="p-2">
        <PosesTableSkeleton />
      </SurfaceSection>
    );
  }

  return (
    <SurfaceSection className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <PosInPalletCardSkeleton key={index} />
      ))}
    </SurfaceSection>
  );
}
