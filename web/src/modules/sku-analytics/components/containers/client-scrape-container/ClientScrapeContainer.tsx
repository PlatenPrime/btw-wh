import type { ClientScrapeKonkName } from "@/lib/client-scrape";
import type { KonkDto } from "@/modules/konks/api/types";
import type {
  ClientSlicePendingPayload,
  ClientSkugrPendingPayload,
} from "@/modules/sku-analytics/api/types";
import type { ClientScrapeSliceDayChoice } from "@/modules/sku-analytics/components/cards/client-scrape-konk-card";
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
import { sliceDateToYmd } from "@/modules/sku-analytics/utils/client-scrape-slice-date";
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
  previousSliceQueues: Record<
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

function emptyDayChoice(): Record<
  ClientScrapeKonkName,
  ClientScrapeSliceDayChoice
> {
  return { air: "open", balun: "open", dojdevik: "open" };
}

export function ClientScrapeContainer({
  konks,
  sliceQueues,
  previousSliceQueues,
  fillQueues,
  queuesRefreshing,
  onRefreshQueues,
}: ClientScrapeContainerProps) {
  const [dayChoice, setDayChoice] = useState(emptyDayChoice);
  const [errorsDialog, setErrorsDialog] = useState<{
    konkName: ClientScrapeKonkName;
    mode: "compensate" | "fill";
  } | null>(null);

  const selectedSliceQueues = useMemo(() => {
    const next = { ...sliceQueues };
    for (const konk of CLIENT_SCRAPE_KONKS) {
      if (dayChoice[konk] === "previous") {
        next[konk] = previousSliceQueues[konk];
      }
    }
    return next;
  }, [dayChoice, previousSliceQueues, sliceQueues]);

  const sliceItems = useMemo(
    () => ({
      air: selectedSliceQueues.air.data?.items ?? [],
      balun: selectedSliceQueues.balun.data?.items ?? [],
      dojdevik: selectedSliceQueues.dojdevik.data?.items ?? [],
    }),
    [selectedSliceQueues],
  );
  const sliceDates = useMemo(
    () => ({
      air: sliceDateToYmd(selectedSliceQueues.air.data?.date) ?? undefined,
      balun: sliceDateToYmd(selectedSliceQueues.balun.data?.date) ?? undefined,
      dojdevik:
        sliceDateToYmd(selectedSliceQueues.dojdevik.data?.date) ?? undefined,
    }),
    [selectedSliceQueues],
  );
  const fillItems = useMemo(
    () => ({
      air: fillQueues.air.data?.items ?? [],
      balun: fillQueues.balun.data?.items ?? [],
      dojdevik: fillQueues.dojdevik.data?.items ?? [],
    }),
    [fillQueues],
  );

  const session = useClientScrapeSession({ sliceItems, sliceDates, fillItems });

  useEffect(() => {
    setDayChoice((curr) => {
      let changed = false;
      const next = { ...curr };
      for (const konk of CLIENT_SCRAPE_KONKS) {
        const previousCount = previousSliceQueues[konk].data?.items.length ?? 0;
        if (curr[konk] === "previous" && previousCount === 0) {
          next[konk] = "open";
          changed = true;
        }
      }
      return changed ? next : curr;
    });
  }, [previousSliceQueues]);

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
      const queue = selectedSliceQueues[konkName];
      const pendingCount = queue.data?.items.length ?? 0;
      const previousQueue = previousSliceQueues[konkName];
      const previousCount = previousQueue.data?.items.length ?? 0;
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
        sliceDayChoice: dayChoice[konkName],
        previousDayAvailable: previousCount > 0 || previousQueue.isError,
        dateSwitchDisabled: thisBusy || otherModeRunning,
        canStart:
          session.extensionAvailable !== false &&
          !otherModeRunning &&
          !empty &&
          !queue.isError &&
          !thisBusy,
        startDisabledReason,
      };
    });
  }, [
    dayChoice,
    konks,
    previousSliceQueues,
    selectedSliceQueues,
    session.extensionAvailable,
    session.runs,
  ]);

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

  const dialogRun = errorsDialog
    ? session.runs[errorsDialog.konkName]
    : undefined;
  const dialogTitle = errorsDialog
    ? konkMeta(konks, errorsDialog.konkName).title
    : "";
  const dialogBusy = Boolean(dialogRun?.running || dialogRun?.starting);

  return (
    <ClientScrapeContainerView
      extensionAvailable={session.extensionAvailable}
      compensateCards={compensateCards}
      fillCards={fillCards}
      runs={session.runs}
      pauseLabels={pauseLabels}
      anyRunning={session.anyRunning}
      queuesRefreshing={queuesRefreshing}
      errorsDialogOpen={Boolean(errorsDialog)}
      errorsDialogTitle={dialogTitle}
      errorsDialogItems={dialogRun?.errors ?? []}
      errorsDialogDisabled={dialogBusy}
      onRecheckExtension={() => void session.checkExtension()}
      onRefreshQueues={onRefreshQueues}
      onStopAll={() => session.stopAll()}
      onStartCompensate={(konkName) => void session.startCompensate(konkName)}
      onStartFill={(konkName) => void session.startFill(konkName)}
      onStopKonk={(konkName) => session.stopKonk(konkName)}
      onOpenCompensateErrors={(konkName) =>
        setErrorsDialog({ konkName, mode: "compensate" })
      }
      onOpenFillErrors={(konkName) =>
        setErrorsDialog({ konkName, mode: "fill" })
      }
      onErrorsDialogOpenChange={(open) => {
        if (!open) setErrorsDialog(null);
      }}
      onRetryDialogItem={(id) => {
        if (!errorsDialog) return;
        void session.retryErrorItem(errorsDialog.konkName, id);
        setErrorsDialog(null);
      }}
      onRetryDialogErrors={() => {
        if (!errorsDialog) return;
        void session.retryErrors(errorsDialog.konkName);
        setErrorsDialog(null);
      }}
      onSliceDayChoiceChange={(konkName, choice) => {
        const run = session.runs[konkName];
        if (run?.running || run?.starting) return;
        setDayChoice((curr) => ({ ...curr, [konkName]: choice }));
      }}
      onRefreshCompensate={(konkName) => {
        sliceQueues[konkName].refetch();
        previousSliceQueues[konkName].refetch();
      }}
      onRefreshFill={(konkName) => fillQueues[konkName].refetch()}
    />
  );
}
