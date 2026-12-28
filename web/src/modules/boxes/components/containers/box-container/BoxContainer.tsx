import type { BoxDto } from "@/modules/boxes/api/types";
import { BoxDetailHeaderActions } from "@/modules/boxes/components/actions/box-detail-header-actions";
import { BoxContainerView } from "./BoxContainerView";

interface BoxContainerProps {
  box: BoxDto;
}

export function BoxContainer({ box }: BoxContainerProps) {
  return (
    <>
      <BoxDetailHeaderActions box={box} />
      <BoxContainerView box={box} />
    </>
  );
}
