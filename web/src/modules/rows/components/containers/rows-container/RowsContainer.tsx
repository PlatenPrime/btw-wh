import { useListViewMode } from "@/hooks/useListViewMode";
import type { RowDto } from "@/modules/rows/api/types/dto";
import { RowsContainerView } from "@/modules/rows/components/containers/rows-container/RowsContainerView";

interface RowsContainerProps {
  data: RowDto[];
}

export function RowsContainer({ data }: RowsContainerProps) {
  const { viewMode, setViewMode } = useListViewMode("rows");

  return (
    <RowsContainerView
      data={data}
      viewMode={viewMode}
      onViewModeChange={setViewMode}
    />
  );
}
