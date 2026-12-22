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
import { useEffect, useMemo, useState } from "react";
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
  const session = useClientScrapeSession();
  const [logOpen, setLogOpen] = useState(false);
  const [logFilter, setLogFilter] = useState<ClientScrapeKonkName | "all">(
    "all",
  );

  useEffect(() => {
    const last = session.logs[session.logs.length - 1];
    if (last?.level === "error") {
      setLogOpen(true);
    }
  }, [session.logs]);

  const pauseLabels = useMemo(() => {
    const next: Partial<Record<ClientScrapeKonkName, string | null>> = {};
    for (const konk of CLIENT_SCRAPE_KONKS) {
      const worker = session.workers[konk];
      next[konk] =
        worker?.running && worker.pauseUntil
          ? formatPauseRemaining(worker.pauseUntil, session.now)
          : null;
    }
    return next;
  }, [session.now, session.workers]);

  const compensateCards = useMemo<ClientScrapeQueueCardModel[]>(() => {
    return CLIENT_SCRAPE_KONKS.map((konkName) => {
      const queue = sliceQueues[konkName];
      const pendingCount = queue.data?.items.length ?? 0;
      const worker = session.workers[konkName];
      const meta = konkMeta(konks, konkName);
      const otherModeRunning = Boolean(
        worker?.running && worker.mode === "fill",
      );
      const empty = pendingCount === 0 && !queue.isError;
      let startDisabledReason: string | null = null;
      if (session.extensionAvailable === null) {
        startDisabledReason = "Перевірка розширення…";
      } else if (session.extensionAvailable !== true) {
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
          session.extensionAvailable === true &&
          !otherModeRunning &&
          !empty &&
          !queue.isError &&
          !(worker?.running && worker.mode === "compensate"),
        startDisabledReason,
      };
    });
  }, [konks, session.extensionAvailable, session.workers, sliceQueues]);

  const fillCards = useMemo<ClientScrapeQueueCardModel[]>(() => {
    return CLIENT_SCRAPE_KONKS.map((konkName) => {
      const queue = fillQueues[konkName];
      const pendingCount = queue.data?.items.length ?? 0;
      const worker = session.workers[konkName];
      const meta = konkMeta(konks, konkName);
      const otherModeRunning = Boolean(
        worker?.running && worker.mode === "compensate",
      );
      const empty = pendingCount === 0 && !queue.isError;
      let startDisabledReason: string | null = null;
      if (session.extensionAvailable === null) {
        startDisabledReason = "Перевірка розширення…";
      } else if (session.extensionAvailable !== true) {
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
          session.extensionAvailable === true &&
          !otherModeRunning &&
          !empty &&
          !queue.isError &&
          !(worker?.running && worker.mode === "fill"),
        startDisabledReason,
      };
    });
  }, [fillQueues, konks, session.extensionAvailable, session.workers]);

  return (
    <ClientScrapeContainerView
      extensionAvailable={session.extensionAvailable}
      compensateCards={compensateCards}
      fillCards={fillCards}
      workers={session.workers}
      pauseLabels={pauseLabels}
      logs={session.logs}
      logOpen={logOpen}
      logFilter={logFilter}
      anyRunning={session.anyRunning}
      queuesRefreshing={queuesRefreshing}
      onRecheckExtension={() => void session.checkExtension()}
      onRefreshQueues={onRefreshQueues}
      onStopAll={() => void session.stopAll()}
      onStartCompensate={(konkName) => void session.startCompensate(konkName)}
      onStartFill={(konkName) => void session.startFill(konkName)}
      onStopKonk={(konkName) => void session.stopKonk(konkName)}
      onRefreshCompensate={(konkName) => sliceQueues[konkName].refetch()}
      onRefreshFill={(konkName) => fillQueues[konkName].refetch()}
      onLogOpenChange={setLogOpen}
      onLogFilterChange={setLogFilter}
    />
  );
}
