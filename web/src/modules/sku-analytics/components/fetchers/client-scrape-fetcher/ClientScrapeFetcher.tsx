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
import {
  previousSliceYmdFromOpenDate,
  sliceDateToYmd,
} from "@/modules/sku-analytics/utils/client-scrape-slice-date";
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

  const openDate =
    sliceDateToYmd(airSlices.data?.data.date) ??
    sliceDateToYmd(balunSlices.data?.data.date) ??
    sliceDateToYmd(dojdevikSlices.data?.data.date);
  const previousDate = openDate
    ? previousSliceYmdFromOpenDate(openDate)
    : undefined;

  const airPrevious = useClientSlicePendingQuery({
    konkName: "air",
    date: previousDate,
    enabled: Boolean(previousDate),
  });
  const balunPrevious = useClientSlicePendingQuery({
    konkName: "balun",
    date: previousDate,
    enabled: Boolean(previousDate),
  });
  const dojdevikPrevious = useClientSlicePendingQuery({
    konkName: "dojdevik",
    date: previousDate,
    enabled: Boolean(previousDate),
  });

  const airFill = useClientSkugrPendingQuery({ konkName: "air" });
  const balunFill = useClientSkugrPendingQuery({ konkName: "balun" });
  const dojdevikFill = useClientSkugrPendingQuery({ konkName: "dojdevik" });

  const openSlicesLoading =
    (airSlices.isLoading && !airSlices.data) ||
    (balunSlices.isLoading && !balunSlices.data) ||
    (dojdevikSlices.isLoading && !dojdevikSlices.data);
  const previousSlicesLoading =
    Boolean(previousDate) &&
    ((airPrevious.isPending && !airPrevious.data) ||
      (balunPrevious.isPending && !balunPrevious.data) ||
      (dojdevikPrevious.isPending && !dojdevikPrevious.data));
  const isInitialLoading =
    openSlicesLoading ||
    previousSlicesLoading ||
    (airFill.isLoading && !airFill.data) ||
    (balunFill.isLoading && !balunFill.data) ||
    (dojdevikFill.isLoading && !dojdevikFill.data);

  const isFetching =
    airSlices.isFetching ||
    balunSlices.isFetching ||
    dojdevikSlices.isFetching ||
    airPrevious.isFetching ||
    balunPrevious.isFetching ||
    dojdevikPrevious.isFetching ||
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

  const previousSliceQueues = useMemo(() => {
    const toPreviousSnapshot = (query: {
      data?: { data: ClientSlicePendingPayload };
      isError: boolean;
      refetch: () => unknown;
    }): ClientScrapeQueueSnapshot<ClientSlicePendingPayload> => {
      const snapshot = toSnapshot<ClientSlicePendingPayload>(query);
      const payloadDate = sliceDateToYmd(snapshot.data?.date);
      const mismatch = Boolean(
        previousDate && payloadDate && payloadDate !== previousDate,
      );
      if (!mismatch) return snapshot;
      return {
        data: undefined,
        isError: true,
        refetch: snapshot.refetch,
      };
    };

    return {
      air: toPreviousSnapshot(airPrevious),
      balun: toPreviousSnapshot(balunPrevious),
      dojdevik: toPreviousSnapshot(dojdevikPrevious),
    } satisfies Record<
      ClientScrapeKonkName,
      ClientScrapeQueueSnapshot<ClientSlicePendingPayload>
    >;
  }, [airPrevious, balunPrevious, dojdevikPrevious, previousDate]);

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
        previousSliceQueues={previousSliceQueues}
        fillQueues={fillQueues}
        queuesRefreshing={isFetching}
        onRefreshQueues={refreshQueues}
      />
    </DataRefetchOverlay>
  );
}
