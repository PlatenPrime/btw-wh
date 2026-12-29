import { ContentRevealStagger } from "@/components/shared/motion";
import { SurfaceSection } from "@/components/shared/layout";
import type { IPos } from "@/modules/poses/api/types";
import { PosInPalletCard } from "@/modules/poses/components/cards/pos-in-pallet-card/PosInPalletCard";
import { PosesTable } from "@/modules/poses/components/tables/poses-table";
import type { ListViewMode } from "@/types/list-view-mode";

interface PosesByPalletContainerViewProps {
  poses: IPos[];
  viewMode: ListViewMode;
}

export function PosesByPalletContainerView({
  poses,
  viewMode,
}: PosesByPalletContainerViewProps) {
  return (
    <SurfaceSection className={viewMode === "table" ? "p-2" : undefined}>
      {viewMode === "table" ? (
        <PosesTable poses={poses} />
      ) : (
        <ContentRevealStagger className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {poses.map((pos) => (
            <PosInPalletCard key={pos._id} pos={pos} />
          ))}
        </ContentRevealStagger>
      )}
    </SurfaceSection>
  );
}
