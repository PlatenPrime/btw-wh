import { PaginationControls } from "@/components/shared/controls";
import type { BoxesResponseDto } from "@/modules/boxes/api/types";
import { BoxesGrid } from "@/modules/boxes/components/lists/boxes-grid";

interface BoxesContainerViewProps {
  data: BoxesResponseDto;
  onPageChange: (page: number) => void;
}

export function BoxesContainerView({
  data,
  onPageChange,
}: BoxesContainerViewProps) {
  return (
    <div className="grid gap-2">
      <PaginationControls
        currentPage={data.pagination.page}
        totalPages={data.pagination.totalPages}
        onPageChange={onPageChange}
      />
      <BoxesGrid boxes={data.data} />
    </div>
  );
}
