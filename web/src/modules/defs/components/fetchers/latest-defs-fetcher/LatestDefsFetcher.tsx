import { ContentReveal } from "@/components/shared/motion";
import { ErrorDisplay } from "@/components/shared/errors";
import { useLatestDefsQuery } from "@/modules/defs/api/hooks/queries/useLatestDefsQuery";
import type { GetLatestDefsResponse } from "@/modules/defs/api/types/dto";
import type { ComponentType } from "react";

interface LatestDefsFetcherProps {
  ContainerComponent: ComponentType<{
    defsData: GetLatestDefsResponse["data"];
  }>;
  SkeletonComponent: ComponentType;
}

export function LatestDefsFetcher({
  ContainerComponent,
  SkeletonComponent,
}: LatestDefsFetcherProps) {
  const defsQuery = useLatestDefsQuery();

  if (defsQuery.isLoading) return <SkeletonComponent />;

  if (defsQuery.error)
    return (
      <ErrorDisplay
        error={defsQuery.error}
        title="Помилка завантаження дефіцитів"
        description="Не вдалося завантажити дані про дефіцити"
        onRetry={defsQuery.refetch}
      />
    );

  if (!defsQuery.data?.data)
    return (
      <ErrorDisplay
        error="Немає даних про дефіцити"
        title="Помилка завантаження дефіцитів"
        description="Не вдалося отримати результат розрахунку. Спробуйте ще раз."
        onRetry={defsQuery.refetch}
      />
    );

  return (
    <ContentReveal lockMotion={defsQuery.isFetching && !defsQuery.isLoading}>
      <ContainerComponent defsData={defsQuery.data.data} />
    </ContentReveal>
  );
}
