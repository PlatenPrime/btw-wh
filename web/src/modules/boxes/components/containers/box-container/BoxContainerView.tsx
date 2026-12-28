import type { BoxDto } from "@/modules/boxes/api/types";
import { BoxDetailsCard } from "@/modules/boxes/components/cards/box-details-card";

interface BoxContainerViewProps {
  box: BoxDto;
}

export function BoxContainerView({ box }: BoxContainerViewProps) {
  return (
    <div className="grid gap-2">
      <BoxDetailsCard box={box} />
    </div>
  );
}
