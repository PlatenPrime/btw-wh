import { DataRefetchOverlay } from "@/components/shared/feedback/data-refetch-overlay/DataRefetchOverlay";
import { ErrorDisplay } from "@/components/shared/errors";
import { LoadingNoData } from "@/components/shared/feedback/loading-states";
import { useBoxesQuery } from "@/modules/boxes/api/hooks/queries/useBoxesQuery";
import type {
  BoxesResponseDto,
  GetBoxesParams,
} from "@/modules/boxes/api/types";

interface BoxesFetcherProps {
  params: GetBoxesParams;
  ContainerComponent: React.ComponentType<{ data: BoxesResponseDto }>;
  SkeletonComponent: React.ComponentType;
}

export function BoxesFetcher({
  params,
  ContainerComponent,
  SkeletonComponent,
}: BoxesFetcherProps) {
  const boxesQuery = useBoxesQuery(params);

  if (boxesQuery.isLoading) {
    return <SkeletonComponent />;
  }

  if (boxesQuery.error) {
    return (
      <ErrorDisplay
        error={boxesQuery.error}
        title="Помилка завантаження списку коробок"
        description="Не вдалося завантажити список коробок"
      />
    );
  }

  if (!boxesQuery.data?.data || boxesQuery.data.data.length === 0) {
    return <LoadingNoData description="Коробки не знайдено" />;
  }

  return (
    <DataRefetchOverlay
      isFetching={boxesQuery.isFetching}
      isLoading={boxesQuery.isLoading}
    >
      <ContainerComponent data={boxesQuery.data} />
    </DataRefetchOverlay>
  );
}
