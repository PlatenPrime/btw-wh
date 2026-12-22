import {
  getClientScrapeStatus,
  isClientScrapeExtensionAvailable,
  startClientScrapeCompensation,
  startClientScrapeFill,
  stopClientScrape,
  subscribeClientScrapeEvents,
  type ClientScrapeKonkName,
  type ClientScrapeLogPayload,
  type ClientScrapeMode,
  type ClientScrapeWorkerStatus,
} from "@/lib/client-scrape";
import { CLIENT_SCRAPE_KONKS, CLIENT_SCRAPE_LOG_LIMIT } from "@/modules/sku-analytics/constants/client-scrape";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

export interface ClientScrapeLogEntry extends ClientScrapeLogPayload {
  id: string;
  at: number;
}

function emptyWorker(
  konk: ClientScrapeKonkName,
  mode: ClientScrapeMode,
): ClientScrapeWorkerStatus {
  return {
    konk,
    mode,
    running: false,
    total: 0,
    index: 0,
    saved: 0,
    skipped: 0,
    error: 0,
    currentTitle: "",
    currentId: "",
    pauseUntil: null,
    pageIndex: 0,
  };
}

function createLogId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `log-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function useClientScrapeSession() {
  const queryClient = useQueryClient();
  const [extensionAvailable, setExtensionAvailable] = useState<boolean | null>(
    null,
  );
  const [workers, setWorkers] = useState<
    Partial<Record<ClientScrapeKonkName, ClientScrapeWorkerStatus>>
  >({});
  const [logs, setLogs] = useState<ClientScrapeLogEntry[]>([]);
  const [now, setNow] = useState(() => Date.now());

  const applyWorker = useCallback((worker: ClientScrapeWorkerStatus) => {
    setWorkers((curr) => ({ ...curr, [worker.konk]: worker }));
  }, []);

  const pushLog = useCallback((payload: ClientScrapeLogPayload) => {
    setLogs((curr) => {
      const next = [
        ...curr,
        { ...payload, id: createLogId(), at: Date.now() },
      ];
      if (next.length <= CLIENT_SCRAPE_LOG_LIMIT) return next;
      return next.slice(next.length - CLIENT_SCRAPE_LOG_LIMIT);
    });
  }, []);

  const checkExtension = useCallback(async () => {
    setExtensionAvailable(null);
    const available = await isClientScrapeExtensionAvailable();
    setExtensionAvailable(available);
    if (!available) {
      return false;
    }
    const status = await getClientScrapeStatus();
    if (status) {
      const next: Partial<Record<ClientScrapeKonkName, ClientScrapeWorkerStatus>> =
        {};
      for (const worker of status.workers) {
        next[worker.konk] = worker;
      }
      setWorkers(next);
    }
    return true;
  }, []);

  useEffect(() => {
    void checkExtension();
  }, [checkExtension]);

  useEffect(() => {
    return subscribeClientScrapeEvents({
      onProgress: (message) => {
        applyWorker(message.payload);
      },
      onLog: (message) => {
        pushLog(message.payload);
      },
      onDone: (message) => {
        const payload = message.payload;
        setWorkers((curr) => {
          const prev = curr[payload.konk] ?? emptyWorker(payload.konk, payload.mode);
          return {
            ...curr,
            [payload.konk]: {
              ...prev,
              running: false,
              pauseUntil: null,
              currentTitle: "",
              currentId: "",
              saved: payload.saved,
              skipped: payload.skipped,
              error: payload.error,
            },
          };
        });
        void queryClient.invalidateQueries({ queryKey: ["sku-slices"] });
        void queryClient.invalidateQueries({ queryKey: ["skugrs"] });
      },
    });
  }, [applyWorker, pushLog, queryClient]);

  const anyPaused = useMemo(
    () =>
      CLIENT_SCRAPE_KONKS.some((konk) => workers[konk]?.pauseUntil != null),
    [workers],
  );

  useEffect(() => {
    if (!anyPaused) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [anyPaused]);

  const startCompensate = useCallback(
    async (konkName: ClientScrapeKonkName) => {
      const available = await checkExtension();
      if (!available) {
        toast.error("Розширення не підключено", {
          description:
            "Встановіть BTW Client Scrape (Load unpacked) і оновіть сторінку.",
        });
        return;
      }
      const result = await startClientScrapeCompensation({ konkName });
      if (!result) {
        toast.error("Розширення не відповіло");
        return;
      }
      if (!result.ok) {
        toast.error(result.message || "Не вдалося запустити компенсацію");
      }
    },
    [checkExtension],
  );

  const startFill = useCallback(
    async (konkName: ClientScrapeKonkName) => {
      const available = await checkExtension();
      if (!available) {
        toast.error("Розширення не підключено", {
          description:
            "Встановіть BTW Client Scrape (Load unpacked) і оновіть сторінку.",
        });
        return;
      }
      const result = await startClientScrapeFill({ konkName });
      if (!result) {
        toast.error("Розширення не відповіло");
        return;
      }
      if (!result.ok) {
        toast.error(result.message || "Не вдалося запустити fill");
      }
    },
    [checkExtension],
  );

  const stopKonk = useCallback(async (konkName: ClientScrapeKonkName) => {
    const result = await stopClientScrape(konkName);
    if (!result) {
      toast.error("Не вдалося зупинити чергу");
    }
  }, []);

  const stopAll = useCallback(async () => {
    const result = await stopClientScrape("all");
    if (!result) {
      toast.error("Не вдалося зупинити черги");
    }
  }, []);

  const anyRunning = useMemo(
    () => CLIENT_SCRAPE_KONKS.some((konk) => workers[konk]?.running),
    [workers],
  );

  return {
    extensionAvailable,
    workers,
    logs,
    now,
    anyRunning,
    checkExtension,
    startCompensate,
    startFill,
    stopKonk,
    stopAll,
  };
}
