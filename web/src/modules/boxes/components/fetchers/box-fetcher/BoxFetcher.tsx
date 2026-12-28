import { ContentReveal } from "@/components/shared/motion";
import { EntityNotFound } from "@/components/shared/entities/entity-not-found";
import { ErrorDisplay } from "@/components/shared/errors";
import { useBoxByIdQuery } from "@/modules/boxes/api/hooks/queries/useBoxByIdQuery";
import type { BoxDto } from "@/modules/boxes/api/types";
import { isAxiosError } from "axios";

interface BoxFetcherProps {
  id: string;
  ContainerComponent: React.ComponentType<{ box: BoxDto }>;
  SkeletonComponent: React.ComponentType;
}

export function BoxFetcher({
  id,
  ContainerComponent,
  SkeletonComponent,
}: BoxFetcherProps) {
  const { data, isLoading, isFetching, error, refetch } = useBoxByIdQuery({
    id,
  });

  if (isLoading) {
    return <SkeletonComponent />;
  }

  const isNotFound = isAxiosError(error) && error.response?.status === 404;

  if (isNotFound || (!error && !data?.data)) {
    return (
      <EntityNotFound
        title="Коробку не знайдено"
        description="Коробки з таким ідентифікатором не існує або її видалено"
        onRetry={() => refetch()}
      />
    );
  }

  if (error) {
    return (
      <ErrorDisplay
        error={error}
        title="Помилка завантаження коробки"
        description="Не вдалося завантажити дані коробки"
      />
    );
  }

  return (
    <ContentReveal lockMotion={isFetching && !isLoading}>
      <ContainerComponent box={data!.data} />
    </ContentReveal>
  );
}
