import {
  captureClientScrapeListing,
  captureClientScrapeProduct,
  closeClientScrapeKonk,
  isClientScrapeExtensionAvailable,
  waitAdaptiveCycle,
  delayWhile,
  jitterMs,
  CLIENT_SCRAPE_CAPTCHA_POLL_MS,
  CLIENT_SCRAPE_LISTING_RETRY_MS,
  CLIENT_SCRAPE_RATE_LIMIT_PAUSE_MS,
  type ClientScrapeKonkName,
  type ClientScrapeMode,
} from "@/lib/client-scrape";
import { useFillClientSkugrPageMutation } from "@/modules/sku-analytics/api/hooks/mutations/useFillClientSkugrPageMutation";
import { usePutClientSkuSliceMutation } from "@/modules/sku-analytics/api/hooks/mutations/usePutClientSkuSliceMutation";
import { sendTelegramMessage } from "@/modules/sku-analytics/api/services/mutations/sendTelegramMessage";
import type {
  ClientSlicePendingItemDto,
  ClientSkugrPendingItemDto,
  FillClientSkugrPageBodyDto,
} from "@/modules/sku-analytics/api/types";
import { CLIENT_SCRAPE_KONKS } from "@/modules/sku-analytics/constants/client-scrape";
import {
  formatClientScrapeRateLimitTelegram,
  type ClientScrapeRateLimitSource,
} from "@/modules/sku-analytics/utils/format-client-scrape-rate-limit-telegram";
import { systemicClientScrapeErrorKey } from "@/modules/sku-analytics/utils/client-scrape-format";
import { mapClientIngestError } from "@/modules/sku-analytics/utils/map-client-ingest-error";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

export interface ClientScrapeErrorItem {
  id: string;
  title: string;
  code?: string;
  message: string;
}

export interface ClientScrapeRunState {
  konk: ClientScrapeKonkName;
  mode: ClientScrapeMode;
  running: boolean;
  starting: boolean;
  total: number;
  saved: number;
  skipped: number;
  error: number;
  remaining: number;
  currentTitle: string;
  currentId: string;
  pauseUntil: number | null;
  captchaWaiting: boolean;
  pageIndex: number;
  errors: ClientScrapeErrorItem[];
  sliceDate?: string;
  workMs: number;
}

export interface ClientScrapeSessionQueues {
  sliceItems: Record<ClientScrapeKonkName, ClientSlicePendingItemDto[]>;
  sliceDates: Record<ClientScrapeKonkName, string | undefined>;
  fillItems: Record<ClientScrapeKonkName, ClientSkugrPendingItemDto[]>;
}

function emptyRun(
  konk: ClientScrapeKonkName,
  mode: ClientScrapeMode,
): ClientScrapeRunState {
  return {
    konk,
    mode,
    running: false,
    starting: false,
    total: 0,
    saved: 0,
    skipped: 0,
    error: 0,
    remaining: 0,
    currentTitle: "",
    currentId: "",
    pauseUntil: null,
    captchaWaiting: false,
    pageIndex: 0,
    errors: [],
    workMs: 0,
  };
}

function remainingOf(run: ClientScrapeRunState): number {
  return Math.max(0, run.total - run.saved - run.skipped - run.error);
}

interface ClientScrapeRateLimitContext {
  mode: ClientScrapeMode;
  title: string;
  url: string;
  source: ClientScrapeRateLimitSource;
}

function notifyClientScrapeRateLimit(
  konk: ClientScrapeKonkName,
  remaining: number,
  context: ClientScrapeRateLimitContext,
): void {
  void sendTelegramMessage({
    destination: "analytics",
    message: formatClientScrapeRateLimitTelegram({
      konk,
      remaining,
      ...context,
    }),
  }).catch(() => {
    toast.error("Не вдалося надіслати алерт 429 у Telegram");
  });
}

export function useClientScrapeSession(queues: ClientScrapeSessionQueues) {
  const queryClient = useQueryClient();
  const putMutation = usePutClientSkuSliceMutation();
  const fillMutation = useFillClientSkugrPageMutation();

  const [extensionAvailable, setExtensionAvailable] = useState<boolean | null>(
    null,
  );
  const [runs, setRuns] = useState<
    Partial<Record<ClientScrapeKonkName, ClientScrapeRunState>>
  >({});
  const [now, setNow] = useState(() => Date.now());

  const stopRef = useRef<Partial<Record<ClientScrapeKonkName, boolean>>>({});
  const lastCaptureErrorRef = useRef<
    Partial<Record<ClientScrapeKonkName, { code?: string; message: string }>>
  >({});
  const runsRef = useRef(runs);
  const sliceItemsRef = useRef(queues.sliceItems);
  const sliceDatesRef = useRef(queues.sliceDates);
  const fillItemsRef = useRef(queues.fillItems);
  runsRef.current = runs;
  sliceItemsRef.current = queues.sliceItems;
  sliceDatesRef.current = queues.sliceDates;
  fillItemsRef.current = queues.fillItems;

  const patchRun = useCallback(
    (
      konk: ClientScrapeKonkName,
      patch:
        | Partial<ClientScrapeRunState>
        | ((curr: ClientScrapeRunState) => ClientScrapeRunState),
    ) => {
      setRuns((curr) => {
        const prev = curr[konk] ?? emptyRun(konk, "compensate");
        const next =
          typeof patch === "function" ? patch(prev) : { ...prev, ...patch };
        return { ...curr, [konk]: { ...next, remaining: remainingOf(next) } };
      });
    },
    [],
  );

  const checkExtension = useCallback(async (silent = false) => {
    if (!silent) {
      setExtensionAvailable(null);
    }
    const available = await isClientScrapeExtensionAvailable();
    setExtensionAvailable(available);
    return available;
  }, []);

  useEffect(() => {
    void checkExtension();
  }, [checkExtension]);

  const anyPaused = useMemo(
    () => CLIENT_SCRAPE_KONKS.some((konk) => runs[konk]?.pauseUntil != null),
    [runs],
  );

  useEffect(() => {
    if (!anyPaused) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [anyPaused]);

  const pauseOnRateLimit = useCallback(
    async (
      konk: ClientScrapeKonkName,
      context: ClientScrapeRateLimitContext,
    ) => {
      const waitMs = jitterMs(
        CLIENT_SCRAPE_RATE_LIMIT_PAUSE_MS.min,
        CLIENT_SCRAPE_RATE_LIMIT_PAUSE_MS.max,
      );
      const remaining = remainingOf(
        runsRef.current[konk] ?? emptyRun(konk, context.mode),
      );
      patchRun(konk, {
        pauseUntil: Date.now() + waitMs,
        captchaWaiting: false,
      });
      notifyClientScrapeRateLimit(konk, remaining, context);
      await delayWhile(waitMs, () => Boolean(stopRef.current[konk]));
      patchRun(konk, { pauseUntil: null });
    },
    [patchRun],
  );

  const pauseOnCaptcha = useCallback(
    async (konk: ClientScrapeKonkName) => {
      if (!runsRef.current[konk]?.captchaWaiting) {
        toast.message("Розв’яжіть капчу у вкладці конкурента", {
          description:
            "Черга цього конкурента чекає, поки сторінка знову відкриється.",
        });
      }
      patchRun(konk, { captchaWaiting: true, pauseUntil: null });
      await delayWhile(CLIENT_SCRAPE_CAPTCHA_POLL_MS, () =>
        Boolean(stopRef.current[konk]),
      );
    },
    [patchRun],
  );

  const processSliceItem = useCallback(
    async (
      konk: ClientScrapeKonkName,
      item: ClientSlicePendingItemDto,
      prefetchUrl?: string,
    ): Promise<"saved" | "skipped" | "error" | "auth" | "stopped"> => {
      let reuseTab = false;
      while (!stopRef.current[konk]) {
        const capture = await captureClientScrapeProduct(
          konk,
          item.url,
          reuseTab,
          reuseTab ? undefined : prefetchUrl,
        );
        if (stopRef.current[konk]) return "stopped";
        if (capture.captchaRequired) {
          reuseTab = true;
          await pauseOnCaptcha(konk);
          continue;
        }
        reuseTab = false;
        if (runsRef.current[konk]?.captchaWaiting) {
          patchRun(konk, { captchaWaiting: false });
        }
        if (capture.rateLimited) {
          await pauseOnRateLimit(konk, {
            mode: "compensate",
            title: item.title,
            url: item.url,
            source: "storefront",
          });
          continue;
        }
        if (!capture.ok || !capture.data?.html) {
          const code = capture.errorCode;
          const message = capture.errorMessage || "Не вдалося зняти картку.";
          lastCaptureErrorRef.current[konk] = { code, message };
          patchRun(konk, (curr) => ({
            ...curr,
            error: curr.error + 1,
            errors: [
              ...curr.errors,
              {
                id: item.skuId,
                title: item.title,
                code,
                message,
              },
            ],
          }));
          return "error";
        }

        try {
          const sliceDate = sliceDatesRef.current[konk];
          const body = {
            sourceUrl: item.url,
            html: capture.data.html,
            ...(capture.data.cart ? { cart: capture.data.cart } : {}),
            ...(sliceDate ? { date: sliceDate } : {}),
          };
          const res = await putMutation.mutateAsync({
            konkName: konk,
            skuId: item.skuId,
            body,
          });
          const status = res.data.status;
          patchRun(konk, (curr) => ({
            ...curr,
            saved: status === "saved" ? curr.saved + 1 : curr.saved,
            skipped: status === "skipped" ? curr.skipped + 1 : curr.skipped,
          }));
          return status;
        } catch (error) {
          const mapped = mapClientIngestError(error);
          if (mapped.rateLimited) {
            await pauseOnRateLimit(konk, {
              mode: "compensate",
              title: item.title,
              url: item.url,
              source: "api",
            });
            continue;
          }
          lastCaptureErrorRef.current[konk] = {
            code: mapped.code,
            message: mapped.message,
          };
          patchRun(konk, (curr) => ({
            ...curr,
            error: curr.error + 1,
            errors: [
              ...curr.errors,
              {
                id: item.skuId,
                title: item.title,
                code: mapped.code,
                message: mapped.message,
              },
            ],
          }));
          return mapped.stopQueue ? "auth" : "error";
        }
      }
      return "stopped";
    },
    [patchRun, pauseOnCaptcha, pauseOnRateLimit, putMutation],
  );

  const fillGroup = useCallback(
    async (
      konk: ClientScrapeKonkName,
      group: ClientSkugrPendingItemDto,
    ): Promise<"done" | "error" | "auth" | "stopped"> => {
      let pageUrl: string | null = group.url;
      let pageIndex = 0;

      let reuseTab = false;
      while (pageUrl && !stopRef.current[konk]) {
        const currentPageUrl = pageUrl;
        const startedAt = Date.now();
        pageIndex += 1;
        patchRun(konk, {
          pageIndex,
          currentTitle: group.title,
          currentId: group.skugrId,
        });

        const captureOnce = async () =>
          captureClientScrapeListing(konk, currentPageUrl, reuseTab);

        let capture = await captureOnce();
        if (stopRef.current[konk]) return "stopped";
        if (capture.captchaRequired) {
          reuseTab = true;
          await pauseOnCaptcha(konk);
          pageIndex -= 1;
          continue;
        }
        reuseTab = false;
        if (runsRef.current[konk]?.captchaWaiting) {
          patchRun(konk, { captchaWaiting: false });
        }
        if (capture.rateLimited) {
          await pauseOnRateLimit(konk, {
            mode: "fill",
            title: group.title,
            url: currentPageUrl,
            source: "storefront",
          });
          pageIndex -= 1;
          continue;
        }

        const listingBroken =
          !capture.ok ||
          (konk === "air"
            ? !capture.data?.products
            : typeof capture.data?.html !== "string");

        if (listingBroken) {
          await delayWhile(
            jitterMs(
              CLIENT_SCRAPE_LISTING_RETRY_MS.min,
              CLIENT_SCRAPE_LISTING_RETRY_MS.max,
            ),
            () => Boolean(stopRef.current[konk]),
          );
          if (stopRef.current[konk]) return "stopped";
          capture = await captureOnce();
        }

        if (capture.captchaRequired) {
          reuseTab = true;
          await pauseOnCaptcha(konk);
          pageIndex -= 1;
          continue;
        }
        if (capture.rateLimited) {
          await pauseOnRateLimit(konk, {
            mode: "fill",
            title: group.title,
            url: currentPageUrl,
            source: "storefront",
          });
          pageIndex -= 1;
          continue;
        }
        if (
          !capture.ok ||
          (konk === "air"
            ? !capture.data?.products
            : typeof capture.data?.html !== "string")
        ) {
          patchRun(konk, (curr) => ({
            ...curr,
            error: curr.error + 1,
            errors: [
              ...curr.errors,
              {
                id: group.skugrId,
                title: group.title,
                code: capture.errorCode || "CAPTURE_FAILED",
                message: capture.errorMessage || "Не вдалося зняти лістинг.",
              },
            ],
          }));
          return "error";
        }

        const body: FillClientSkugrPageBodyDto =
          konk === "air"
            ? {
                sourceUrl: group.url,
                pageUrl: currentPageUrl,
                products: capture.data?.products ?? [],
                nextPageUrl: capture.data?.nextPageUrl ?? null,
                hasListingMarkup: Boolean(capture.data?.hasListingMarkup),
              }
            : {
                sourceUrl: group.url,
                pageUrl: capture.data?.pageUrl || currentPageUrl,
                html: capture.data?.html || "",
              };

        try {
          const res = await fillMutation.mutateAsync({
            konkName: konk,
            skugrId: group.skugrId,
            body,
          });
          pageUrl = res.data.nextPageUrl;
        } catch (error) {
          const mapped = mapClientIngestError(error);
          if (mapped.rateLimited) {
            await pauseOnRateLimit(konk, {
              mode: "fill",
              title: group.title,
              url: currentPageUrl,
              source: "api",
            });
            pageIndex -= 1;
            continue;
          }
          if (mapped.status === 422) {
            await delayWhile(
              jitterMs(
                CLIENT_SCRAPE_LISTING_RETRY_MS.min,
                CLIENT_SCRAPE_LISTING_RETRY_MS.max,
              ),
              () => Boolean(stopRef.current[konk]),
            );
            if (stopRef.current[konk]) return "stopped";
            const retryCapture = await captureOnce();
            if (retryCapture.captchaRequired) {
              reuseTab = true;
              await pauseOnCaptcha(konk);
              pageIndex -= 1;
              continue;
            }
            if (retryCapture.rateLimited) {
              await pauseOnRateLimit(konk, {
                mode: "fill",
                title: group.title,
                url: currentPageUrl,
                source: "storefront",
              });
              pageIndex -= 1;
              continue;
            }
            if (retryCapture.ok && retryCapture.data) {
              try {
                const retryBody: FillClientSkugrPageBodyDto =
                  konk === "air"
                    ? {
                        sourceUrl: group.url,
                        pageUrl: currentPageUrl,
                        products: retryCapture.data.products ?? [],
                        nextPageUrl: retryCapture.data.nextPageUrl ?? null,
                        hasListingMarkup: Boolean(
                          retryCapture.data.hasListingMarkup,
                        ),
                      }
                    : {
                        sourceUrl: group.url,
                        pageUrl: retryCapture.data.pageUrl || currentPageUrl,
                        html: retryCapture.data.html || "",
                      };
                const retryRes = await fillMutation.mutateAsync({
                  konkName: konk,
                  skugrId: group.skugrId,
                  body: retryBody,
                });
                pageUrl = retryRes.data.nextPageUrl;
                await waitAdaptiveCycle(startedAt, () =>
                  Boolean(stopRef.current[konk]),
                );
                continue;
              } catch (retryError) {
                const retryMapped = mapClientIngestError(retryError);
                if (retryMapped.rateLimited) {
                  await pauseOnRateLimit(konk, {
                    mode: "fill",
                    title: group.title,
                    url: currentPageUrl,
                    source: "api",
                  });
                  pageIndex -= 1;
                  continue;
                }
                patchRun(konk, (curr) => ({
                  ...curr,
                  error: curr.error + 1,
                  errors: [
                    ...curr.errors,
                    {
                      id: group.skugrId,
                      title: group.title,
                      code: retryMapped.code,
                      message: retryMapped.message,
                    },
                  ],
                }));
                return retryMapped.stopQueue ? "auth" : "error";
              }
            }
          }
          patchRun(konk, (curr) => ({
            ...curr,
            error: curr.error + 1,
            errors: [
              ...curr.errors,
              {
                id: group.skugrId,
                title: group.title,
                code: mapped.code,
                message: mapped.message,
              },
            ],
          }));
          return mapped.stopQueue ? "auth" : "error";
        }

        await waitAdaptiveCycle(startedAt, () =>
          Boolean(stopRef.current[konk]),
        );
      }

      if (stopRef.current[konk]) return "stopped";
      patchRun(konk, (curr) => ({ ...curr, saved: curr.saved + 1 }));
      return "done";
    },
    [fillMutation, patchRun, pauseOnCaptcha, pauseOnRateLimit],
  );

  const finishRun = useCallback(
    async (konk: ClientScrapeKonkName, mode: ClientScrapeMode) => {
      await closeClientScrapeKonk(konk);
      patchRun(konk, {
        running: false,
        starting: false,
        pauseUntil: null,
        captchaWaiting: false,
        currentTitle: "",
        currentId: "",
      });
      if (mode === "compensate") {
        void queryClient.invalidateQueries({
          queryKey: ["sku-slices", "client", konk, "pending"],
        });
      } else {
        void queryClient.invalidateQueries({
          queryKey: ["skugrs", "client", konk, "pending"],
        });
      }
    },
    [patchRun, queryClient],
  );

  const startCompensate = useCallback(
    async (konkName: ClientScrapeKonkName, retryIds?: string[]) => {
      const current = runsRef.current[konkName];
      if (current?.running || current?.starting) return;

      const retryIdSet = retryIds ? new Set(retryIds) : null;
      const preservedErrors = retryIdSet
        ? (current?.errors ?? []).filter((entry) => !retryIdSet.has(entry.id))
        : [];
      const source = sliceItemsRef.current[konkName] ?? [];
      const items = retryIdSet
        ? source.filter((item) => retryIdSet.has(item.skuId))
        : source;
      if (items.length === 0) {
        toast.error("Черга порожня");
        return;
      }

      patchRun(konkName, {
        ...emptyRun(konkName, "compensate"),
        starting: true,
        errors: preservedErrors,
      });

      const available = await checkExtension(true);
      if (!available) {
        patchRun(konkName, { starting: false, errors: preservedErrors });
        toast.error("Розширення не підключено", {
          description:
            "Встановіть BTW Client Scrape (Load unpacked) і оновіть сторінку.",
        });
        return;
      }

      stopRef.current[konkName] = false;
      delete lastCaptureErrorRef.current[konkName];
      patchRun(konkName, {
        ...emptyRun(konkName, "compensate"),
        running: true,
        starting: false,
        total: items.length,
        remaining: items.length,
        errors: preservedErrors,
        sliceDate: sliceDatesRef.current[konkName],
      });

      let systemicStreakKey: string | null = null;
      let systemicStreakCount = 0;

      for (let i = 0; i < items.length; i += 1) {
        if (stopRef.current[konkName]) break;
        const startedAt = Date.now();
        const item = items[i];
        const prefetchUrl = konkName === "air" ? undefined : items[i + 1]?.url;
        patchRun(konkName, {
          currentTitle: item.title,
          currentId: item.skuId,
        });
        const outcome = await processSliceItem(konkName, item, prefetchUrl);
        if (outcome === "auth" || outcome === "stopped") break;
        if (outcome === "error") {
          const lastError = lastCaptureErrorRef.current[konkName];
          const streakKey = systemicClientScrapeErrorKey(
            lastError?.code,
            lastError?.message,
          );
          if (streakKey && streakKey === systemicStreakKey) {
            systemicStreakCount += 1;
          } else {
            systemicStreakKey = streakKey;
            systemicStreakCount = streakKey ? 1 : 0;
          }
          if (systemicStreakCount >= 3) {
            toast.error("Чергу зупинено: повторювана системна помилка", {
              description:
                "Перевір розширення, Reload unpacked і повтори помилки після зупинки.",
            });
            break;
          }
        } else {
          systemicStreakKey = null;
          systemicStreakCount = 0;
        }
        if (i < items.length - 1) {
          await waitAdaptiveCycle(startedAt, () =>
            Boolean(stopRef.current[konkName]),
          );
        }
        patchRun(konkName, (curr) => ({
          ...curr,
          workMs: curr.workMs + (Date.now() - startedAt),
        }));
      }

      await finishRun(konkName, "compensate");
    },
    [checkExtension, finishRun, patchRun, processSliceItem],
  );

  const startFill = useCallback(
    async (konkName: ClientScrapeKonkName, retryIds?: string[]) => {
      const current = runsRef.current[konkName];
      if (current?.running || current?.starting) return;

      const retryIdSet = retryIds ? new Set(retryIds) : null;
      const preservedErrors = retryIdSet
        ? (current?.errors ?? []).filter((entry) => !retryIdSet.has(entry.id))
        : [];
      const source = fillItemsRef.current[konkName] ?? [];
      const items = retryIdSet
        ? source.filter((item) => retryIdSet.has(item.skugrId))
        : source;
      if (items.length === 0) {
        toast.error("Черга груп порожня");
        return;
      }

      patchRun(konkName, {
        ...emptyRun(konkName, "fill"),
        starting: true,
        errors: preservedErrors,
      });

      const available = await checkExtension(true);
      if (!available) {
        patchRun(konkName, { starting: false, errors: preservedErrors });
        toast.error("Розширення не підключено", {
          description:
            "Встановіть BTW Client Scrape (Load unpacked) і оновіть сторінку.",
        });
        return;
      }

      stopRef.current[konkName] = false;
      patchRun(konkName, {
        ...emptyRun(konkName, "fill"),
        running: true,
        starting: false,
        total: items.length,
        remaining: items.length,
        errors: preservedErrors,
      });

      for (let i = 0; i < items.length; i += 1) {
        if (stopRef.current[konkName]) break;
        const startedAt = Date.now();
        const outcome = await fillGroup(konkName, items[i]);
        if (outcome === "auth" || outcome === "stopped") break;
        if (outcome === "error" && i < items.length - 1) {
          await waitAdaptiveCycle(startedAt, () =>
            Boolean(stopRef.current[konkName]),
          );
        }
      }

      await finishRun(konkName, "fill");
    },
    [checkExtension, fillGroup, finishRun, patchRun],
  );

  const retryErrors = useCallback(
    async (konkName: ClientScrapeKonkName) => {
      const run = runsRef.current[konkName];
      if (!run || run.running || run.errors.length === 0) return;
      const ids = run.errors.map((entry) => entry.id);
      if (run.mode === "fill") {
        await startFill(konkName, ids);
        return;
      }
      await startCompensate(konkName, ids);
    },
    [startCompensate, startFill],
  );

  const retryErrorItem = useCallback(
    async (konkName: ClientScrapeKonkName, id: string) => {
      const run = runsRef.current[konkName];
      if (!run || run.running) return;
      if (run.mode === "fill") {
        await startFill(konkName, [id]);
        return;
      }
      await startCompensate(konkName, [id]);
    },
    [startCompensate, startFill],
  );

  const stopKonk = useCallback((konkName: ClientScrapeKonkName) => {
    stopRef.current[konkName] = true;
  }, []);

  const stopAll = useCallback(() => {
    for (const konk of CLIENT_SCRAPE_KONKS) {
      stopRef.current[konk] = true;
    }
  }, []);

  const anyRunning = useMemo(
    () =>
      CLIENT_SCRAPE_KONKS.some(
        (konk) => runs[konk]?.running || runs[konk]?.starting,
      ),
    [runs],
  );

  return {
    extensionAvailable,
    runs,
    now,
    anyRunning,
    checkExtension: () => checkExtension(false),
    startCompensate,
    startFill,
    retryErrors,
    retryErrorItem,
    stopKonk,
    stopAll,
  };
}
