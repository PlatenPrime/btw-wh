import { useListViewMode } from "@/hooks/useListViewMode";
import type { ZoneDto, ZonesResponseDto } from "@/modules/zones/api/types";
import { ZonesContainerView } from "@/modules/zones/components/containers/zones-container/ZonesContainerView";

interface ZonesContainerProps {
  data: ZonesResponseDto;
  onEdit?: (zone: ZoneDto) => void;
  onDelete?: (zone: ZoneDto) => void;
  onPageChange?: (page: number) => void;
}

export function ZonesContainer({
  data,
  onEdit,
  onDelete,
  onPageChange,
}: ZonesContainerProps) {
  const { viewMode } = useListViewMode("zones");

  return (
    <ZonesContainerView
      data={data}
      viewMode={viewMode}
      onEdit={onEdit}
      onDelete={onDelete}
      onPageChange={onPageChange}
    />
  );
}
