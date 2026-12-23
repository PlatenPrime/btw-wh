import type { ClientScrapeKonkName } from "@/lib/client-scrape";
import type { KonkDto } from "@/modules/konks/api/types";
import type {
  ClientSlicePendingPayload,
  ClientSkugrPendingPayload,
} from "@/modules/sku-analytics/api/types";
import {
  CLIENT_SCRAPE_KONK_LABEL,
  CLIENT_SCRAPE_KONKS,
} from "@/modules/sku-analytics/constants/client-scrape";
import { useClientScrapeSession } from "@/modules/sku-analytics/hooks/useClientScrapeSession";
import {
  formatClientScrapeDate,
  formatClientScrapeRotation,
  formatPauseRemaining,
} from "@/modules/sku-analytics/utils/client-scrape-format";
import { useMemo } from "react";
import {
  ClientScrapeContainerView,
  type ClientScrapeQueueCardModel,
} from "./ClientScrapeContainerView";

export interface ClientScrapeQueueSnapshot<T> {
  data: T | undefined;
  isError: boolean;
  refetch: () => void;
}

export interface ClientScrapeContainerProps {
  konks: KonkDto[];
  sliceQueues: Record<
    ClientScrapeKonkName,
    ClientScrapeQueueSnapshot<ClientSlicePendingPayload>
  >;
  fillQueues: Record<
    ClientScrapeKonkName,
    ClientScrapeQueueSnapshot<ClientSkugrPendingPayload>
  >;
  queuesRefreshing: boolean;
  onRefreshQueues: () => void;
}

function konkMeta(konks: KonkDto[], name: ClientScrapeKonkName) {
  const found = konks.find((konk) => konk.name.toLowerCase() === name);
  return {
    title: found?.title || CLIENT_SCRAPE_KONK_LABEL[name],
    imageUrl: found?.imageUrl,
  };
}

export function ClientScrapeContainer({
  konks,
  sliceQueues,
  fillQueues,
  queuesRefreshing,
  onRefreshQueues,
}: ClientScrapeContainerProps) {
  const sliceItems = useMemo(
    () => ({
      air: sliceQueues.air.data?.items ?? [],
      balun: sliceQueues.balun.data?.items ?? [],
      dojdevik: sliceQueues.dojdevik.data?.items ?? [],
    }),
    [sliceQueues],
  );
  const fillItems = useMemo(
    () => ({
      air: fillQueues.air.data?.items ?? [],
      balun: fillQueues.balun.data?.items ?? [],
      dojdevik: fillQueues.dojdevik.data?.items ?? [],
    }),
    [fillQueues],
  );

  const session = useClientScrapeSession({ sliceItems, fillItems });

  const pauseLabels = useMemo(() => {
    const next: Partial<Record<ClientScrapeKonkName, string | null>> = {};
    for (const konk of CLIENT_SCRAPE_KONKS) {
      const run = session.runs[konk];
      next[konk] =
        run?.running && run.pauseUntil
          ? formatPauseRemaining(run.pauseUntil, session.now)
          : null;
    }
    return next;
  }, [session.now, session.runs]);

  const compensateCards = useMemo<ClientScrapeQueueCardModel[]>(() => {
    return CLIENT_SCRAPE_KONKS.map((konkName) => {
      const queue = sliceQueues[konkName];
      const pendingCount = queue.data?.items.length ?? 0;
      const run = session.runs[konkName];
      const meta = konkMeta(konks, konkName);
      const otherModeRunning = Boolean(
        (run?.running || run?.starting) && run.mode === "fill",
      );
      const thisBusy = Boolean(
        (run?.running || run?.starting) && run.mode === "compensate",
      );
      const empty = pendingCount === 0 && !queue.isError;
      let startDisabledReason: string | null = null;
      if (session.extensionAvailable === false) {
        startDisabledReason = "Спочатку підключіть розширення.";
      } else if (otherModeRunning) {
        startDisabledReason = "На цьому конкуренті вже йде fill.";
      } else if (empty) {
        startDisabledReason = "Черга порожня.";
      } else if (queue.isError) {
        startDisabledReason = "Черга не завантажилась.";
      }

      return {
        konkName,
        title: meta.title,
        fallbackLabel: CLIENT_SCRAPE_KONK_LABEL[konkName],
        imageUrl: meta.imageUrl,
        mode: "compensate" as const,
        pendingCount,
        pendingLabel: "У черзі",
        dateLabel: formatClientScrapeDate(queue.data?.date),
        rotationLabel: formatClientScrapeRotation(queue.data?.rotation),
        loadError: queue.isError,
        canStart:
          session.extensionAvailable !== false &&
          !otherModeRunning &&
          !empty &&
          !queue.isError &&
          !thisBusy,
        startDisabledReason,
      };
    });
  }, [konks, session.extensionAvailable, session.runs, sliceQueues]);

  const fillCards = useMemo<ClientScrapeQueueCardModel[]>(() => {
    return CLIENT_SCRAPE_KONKS.map((konkName) => {
      const queue = fillQueues[konkName];
      const pendingCount = queue.data?.items.length ?? 0;
      const run = session.runs[konkName];
      const meta = konkMeta(konks, konkName);
      const otherModeRunning = Boolean(
        (run?.running || run?.starting) && run.mode === "compensate",
      );
      const thisBusy = Boolean(
        (run?.running || run?.starting) && run.mode === "fill",
      );
      const empty = pendingCount === 0 && !queue.isError;
      let startDisabledReason: string | null = null;
      if (session.extensionAvailable === false) {
        startDisabledReason = "Спочатку підключіть розширення.";
      } else if (otherModeRunning) {
        startDisabledReason = "На цьому конкуренті вже йде компенсація.";
      } else if (empty) {
        startDisabledReason = "Черга порожня.";
      } else if (queue.isError) {
        startDisabledReason = "Черга не завантажилась.";
      }

      return {
        konkName,
        title: meta.title,
        fallbackLabel: CLIENT_SCRAPE_KONK_LABEL[konkName],
        imageUrl: meta.imageUrl,
        mode: "fill" as const,
        pendingCount,
        pendingLabel: "Груп у черзі",
        dateLabel: null,
        rotationLabel: null,
        loadError: queue.isError,
        canStart:
          session.extensionAvailable !== false &&
          !otherModeRunning &&
          !empty &&
          !queue.isError &&
          !thisBusy,
        startDisabledReason,
      };
    });
  }, [fillQueues, konks, session.extensionAvailable, session.runs]);

  return (
    <ClientScrapeContainerView
      extensionAvailable={session.extensionAvailable}
      compensateCards={compensateCards}
      fillCards={fillCards}
      runs={session.runs}
      pauseLabels={pauseLabels}
      anyRunning={session.anyRunning}
      queuesRefreshing={queuesRefreshing}
      onRecheckExtension={() => void session.checkExtension()}
      onRefreshQueues={onRefreshQueues}
      onStopAll={() => session.stopAll()}
      onStartCompensate={(konkName) => void session.startCompensate(konkName)}
      onStartFill={(konkName) => void session.startFill(konkName)}
      onStopKonk={(konkName) => session.stopKonk(konkName)}
      onRetryCompensateItem={(konkName, id) =>
        void session.retryErrorItem(konkName, id)
      }
      onRetryFillItem={(konkName, id) => void session.retryErrorItem(konkName, id)}
      onRetryCompensateErrors={(konkName) => void session.retryErrors(konkName)}
      onRetryFillErrors={(konkName) => void session.retryErrors(konkName)}
      onRefreshCompensate={(konkName) => sliceQueues[konkName].refetch()}
      onRefreshFill={(konkName) => fillQueues[konkName].refetch()}
    />
  );
}
