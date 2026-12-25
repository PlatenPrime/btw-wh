import { DataRefetchOverlay } from "@/components/shared/feedback/data-refetch-overlay/DataRefetchOverlay";
import { ErrorDisplay } from "@/components/shared/errors";
import { useAskPullQuery } from "@/modules/asks/api/hooks/queries/useAskPullQuery";
import type { GetAskPullResponse } from "@/modules/asks/api/types/dto";
import type { ComponentType } from "react";

interface AskPullPositionsFetcherProps {
  askId: string;
  ContainerComponent: ComponentType<{
    data: GetAskPullResponse;
    isFetching: boolean;
  }>;
  SkeletonComponent: ComponentType;
}

export function AskPullPositionsFetcher({
  askId,
  ContainerComponent,
  SkeletonComponent,
}: AskPullPositionsFetcherProps) {
  const askPullQuery = useAskPullQuery({ askId });

  if (askPullQuery.isLoading) return <SkeletonComponent />;

  if (askPullQuery.error)
    return (
      <ErrorDisplay
        error={askPullQuery.error}
        title="Помилка завантаження позицій для зняття"
        description="Не вдалося завантажити позиції для зняття"
      />
    );

  if (
    !askPullQuery.data ||
    !askPullQuery.data.exists ||
    !askPullQuery.data.data
  ) {
    return null; // Не показываем контейнер если ask не найден
  }

  // Всегда показываем контейнер, даже если снимать не нужно
  return (
    <DataRefetchOverlay
      isFetching={askPullQuery.isFetching}
      isLoading={askPullQuery.isLoading}
    >
      <ContainerComponent
        data={askPullQuery.data.data}
        isFetching={askPullQuery.isFetching}
      />
    </DataRefetchOverlay>
  );
}
