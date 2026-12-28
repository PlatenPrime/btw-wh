import { ContentRevealStagger } from "@/components/shared/motion";
import { SurfaceSection } from "@/components/shared/layout";
import type { BoxDto } from "@/modules/boxes/api/types";
import { BoxCard } from "@/modules/boxes/components/cards/box-card";

interface BoxesGridProps {
  boxes: BoxDto[];
}

export function BoxesGrid({ boxes }: BoxesGridProps) {
  return (
    <SurfaceSection className="p-2">
      <ContentRevealStagger className="grid grid-cols-1 gap-2 lg:grid-cols-2">
        {boxes.map((box) => (
          <BoxCard key={box._id} box={box} />
        ))}
      </ContentRevealStagger>
    </SurfaceSection>
  );
}
