import type { BoxesResponseDto } from "@/modules/boxes/api/types";
import { BoxesContainerView } from "./BoxesContainerView";

interface BoxesContainerProps {
  data: BoxesResponseDto;
  onPageChange: (page: number) => void;
}

export function BoxesContainer({ data, onPageChange }: BoxesContainerProps) {
  return <BoxesContainerView data={data} onPageChange={onPageChange} />;
}
