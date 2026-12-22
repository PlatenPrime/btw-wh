import { DataRefetchOverlay } from "@/components/shared/feedback/data-refetch-overlay/DataRefetchOverlay";
import { useClientSkugrPendingQuery } from "@/modules/sku-analytics/api/hooks/queries/useClientSkugrPendingQuery";
import { useClientSlicePendingQuery } from "@/modules/sku-analytics/api/hooks/queries/useClientSlicePendingQuery";
import {
  ClientScrapeContainer,
  ClientScrapeContainerSkeleton,
} from "@/modules/sku-analytics/components/containers/client-scrape-container";
import type { ClientScrapeQueueSnapshot } from "@/modules/sku-analytics/components/containers/client-scrape-container/ClientScrapeContainer";
import type {
  ClientSlicePendingPayload,
  ClientSkugrPendingPayload,
} from "@/modules/sku-analytics/api/types";
import { useKonksQuery } from "@/modules/konks/api/hooks/queries/useKonksQuery";
import type { ClientScrapeKonkName } from "@/lib/client-scrape";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";

function toSnapshot<T>(query: {
  data?: { data: T };
  isError: boolean;
  refetch: () => unknown;
}): ClientScrapeQueueSnapshot<T> {
  return {
    data: query.data?.data,
    isError: query.isError,
    refetch: () => {
      void query.refetch();
    },
  };
}

export function ClientScrapeFetcher() {
  const queryClient = useQueryClient();
  const konksQuery = useKonksQuery();

  const airSlices = useClientSlicePendingQuery({ konkName: "air" });
  const balunSlices = useClientSlicePendingQuery({ konkName: "balun" });
  const dojdevikSlices = useClientSlicePendingQuery({ konkName: "dojdevik" });

  const airFill = useClientSkugrPendingQuery({ konkName: "air" });
  const balunFill = useClientSkugrPendingQuery({ konkName: "balun" });
  const dojdevikFill = useClientSkugrPendingQuery({ konkName: "dojdevik" });

  // const sliceQueries = {
  //   air: airSlices,
  //   balun: balunSlices,
  //   dojdevik: dojdevikSlices,
  // };
  // const fillQueries = {
  //   air: airFill,
  //   balun: balunFill,
  //   dojdevik: dojdevikFill,
  // };

  const isInitialLoading =
    (airSlices.isLoading && !airSlices.data) ||
    (balunSlices.isLoading && !balunSlices.data) ||
    (dojdevikSlices.isLoading && !dojdevikSlices.data) ||
    (airFill.isLoading && !airFill.data) ||
    (balunFill.isLoading && !balunFill.data) ||
    (dojdevikFill.isLoading && !dojdevikFill.data);

  const isFetching =
    airSlices.isFetching ||
    balunSlices.isFetching ||
    dojdevikSlices.isFetching ||
    airFill.isFetching ||
    balunFill.isFetching ||
    dojdevikFill.isFetching;

  const sliceQueues = useMemo(
    () =>
      ({
        air: toSnapshot<ClientSlicePendingPayload>(airSlices),
        balun: toSnapshot<ClientSlicePendingPayload>(balunSlices),
        dojdevik: toSnapshot<ClientSlicePendingPayload>(dojdevikSlices),
      }) satisfies Record<
        ClientScrapeKonkName,
        ClientScrapeQueueSnapshot<ClientSlicePendingPayload>
      >,
    [airSlices, balunSlices, dojdevikSlices],
  );

  const fillQueues = useMemo(
    () =>
      ({
        air: toSnapshot<ClientSkugrPendingPayload>(airFill),
        balun: toSnapshot<ClientSkugrPendingPayload>(balunFill),
        dojdevik: toSnapshot<ClientSkugrPendingPayload>(dojdevikFill),
      }) satisfies Record<
        ClientScrapeKonkName,
        ClientScrapeQueueSnapshot<ClientSkugrPendingPayload>
      >,
    [airFill, balunFill, dojdevikFill],
  );

  const refreshQueues = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ["sku-slices", "client"] });
    void queryClient.invalidateQueries({ queryKey: ["skugrs", "client"] });
  }, [queryClient]);

  if (isInitialLoading) {
    return <ClientScrapeContainerSkeleton />;
  }

  return (
    <DataRefetchOverlay isFetching={isFetching} isLoading={isInitialLoading}>
      <ClientScrapeContainer
        konks={konksQuery.data?.data ?? []}
        sliceQueues={sliceQueues}
        fillQueues={fillQueues}
        queuesRefreshing={isFetching}
        onRefreshQueues={refreshQueues}
      />
    </DataRefetchOverlay>
  );
}
