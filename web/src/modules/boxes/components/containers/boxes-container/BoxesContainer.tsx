import { useListViewMode } from "@/hooks/useListViewMode";
import type { BoxesResponseDto } from "@/modules/boxes/api/types";
import { BoxesContainerView } from "./BoxesContainerView";

interface BoxesContainerProps {
  data: BoxesResponseDto;
  onPageChange: (page: number) => void;
}

export function BoxesContainer({ data, onPageChange }: BoxesContainerProps) {
  const { viewMode } = useListViewMode("boxes");
  return (
    <BoxesContainerView
      data={data}
      viewMode={viewMode}
      onPageChange={onPageChange}
    />
  );
}
