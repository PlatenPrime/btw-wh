import {
  BTW_CLIENT_SCRAPE_MESSAGE,
  type ClientScrapeCaptureResultMessage,
  type ClientScrapeCloseKonkResultMessage,
  type ClientScrapeInboundMessage,
  type ClientScrapeKonkName,
  type ClientScrapeListingCapture,
  type ClientScrapePongMessage,
  type ClientScrapeProductCapture,
  type ClientScrapeStatusMessage,
  type ClientScrapeStatusPayload,
} from "@/lib/client-scrape/protocol";

const PING_TIMEOUT_MS = 1_500;
const CAPTURE_TIMEOUT_MS = 90_000;
const CLOSE_TIMEOUT_MS = 8_000;

function createRequestId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `scrape-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function isInboundMessage(value: unknown): value is ClientScrapeInboundMessage {
  if (!value || typeof value !== "object") return false;
  const type = (value as { type?: unknown }).type;
  return typeof type === "string" && type.startsWith("BTW_CLIENT_SCRAPE_");
}

function postAndAwait<T extends ClientScrapeInboundMessage>(
  outbound: Record<string, unknown>,
  expectedType: T["type"],
  requestId: string,
  timeoutMs: number,
): Promise<T | null> {
  return new Promise((resolve) => {
    let settled = false;

    const cleanup = () => {
      window.removeEventListener("message", onMessage);
      window.clearTimeout(timer);
    };

    const onMessage = (event: MessageEvent) => {
      if (event.source !== window) return;
      if (!isInboundMessage(event.data)) return;
      const data = event.data as T & { requestId?: string };
      if (data.type !== expectedType || data.requestId !== requestId) return;

      settled = true;
      cleanup();
      resolve(data);
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      cleanup();
      resolve(null);
    }, timeoutMs);

    window.addEventListener("message", onMessage);
    window.postMessage(outbound, window.location.origin);
  });
}

export async function isClientScrapeExtensionAvailable(
  timeoutMs: number = PING_TIMEOUT_MS,
): Promise<boolean> {
  const requestId = createRequestId();
  const pong = await postAndAwait<ClientScrapePongMessage>(
    { type: BTW_CLIENT_SCRAPE_MESSAGE.PING, requestId },
    BTW_CLIENT_SCRAPE_MESSAGE.PONG,
    requestId,
    timeoutMs,
  );
  return pong !== null && pong.ok !== false;
}

export async function getClientScrapeStatus(
  timeoutMs: number = CLOSE_TIMEOUT_MS,
): Promise<ClientScrapeStatusPayload | null> {
  const requestId = createRequestId();
  const status = await postAndAwait<ClientScrapeStatusMessage>(
    { type: BTW_CLIENT_SCRAPE_MESSAGE.GET_STATUS, requestId },
    BTW_CLIENT_SCRAPE_MESSAGE.STATUS,
    requestId,
    timeoutMs,
  );
  if (!status?.ok || !status.data) {
    return null;
  }
  return status.data;
}

export interface ClientScrapeCaptureResult<T> {
  ok: boolean;
  rateLimited?: boolean;
  captchaRequired?: boolean;
  data?: T;
  errorCode?: string;
  errorMessage?: string;
}

async function capture<T>(
  type:
    | typeof BTW_CLIENT_SCRAPE_MESSAGE.CAPTURE_PRODUCT
    | typeof BTW_CLIENT_SCRAPE_MESSAGE.CAPTURE_LISTING,
  konk: ClientScrapeKonkName,
  url: string,
  reuseTab = false,
  prefetchUrl?: string,
): Promise<ClientScrapeCaptureResult<T>> {
  const requestId = createRequestId();
  const outbound: Record<string, unknown> = {
    type,
    requestId,
    konk,
    url,
    reuseTab,
  };
  if (prefetchUrl) {
    outbound.prefetchUrl = prefetchUrl;
  }
  const result = await postAndAwait<ClientScrapeCaptureResultMessage>(
    outbound,
    BTW_CLIENT_SCRAPE_MESSAGE.CAPTURE_RESULT,
    requestId,
    CAPTURE_TIMEOUT_MS,
  );

  if (result === null) {
    return {
      ok: false,
      errorCode: "TIMEOUT",
      errorMessage: "Розширення не відповіло вчасно",
    };
  }
  if (result.captchaRequired) {
    return { ok: true, captchaRequired: true };
  }
  if (result.rateLimited) {
    return { ok: true, rateLimited: true };
  }
  if (!result.ok || !result.data) {
    return {
      ok: false,
      errorCode: result.error?.code || "CAPTURE_FAILED",
      errorMessage: result.error?.message || "Не вдалося зняти сторінку",
    };
  }
  return { ok: true, data: result.data as T };
}

export function captureClientScrapeProduct(
  konk: ClientScrapeKonkName,
  url: string,
  reuseTab = false,
  prefetchUrl?: string,
): Promise<ClientScrapeCaptureResult<ClientScrapeProductCapture>> {
  return capture(
    BTW_CLIENT_SCRAPE_MESSAGE.CAPTURE_PRODUCT,
    konk,
    url,
    reuseTab,
    prefetchUrl,
  );
}

export function captureClientScrapeListing(
  konk: ClientScrapeKonkName,
  url: string,
  reuseTab = false,
): Promise<ClientScrapeCaptureResult<ClientScrapeListingCapture>> {
  return capture(
    BTW_CLIENT_SCRAPE_MESSAGE.CAPTURE_LISTING,
    konk,
    url,
    reuseTab,
  );
}

export async function closeClientScrapeKonk(
  konk: ClientScrapeKonkName | "all",
): Promise<boolean> {
  const requestId = createRequestId();
  const result = await postAndAwait<ClientScrapeCloseKonkResultMessage>(
    { type: BTW_CLIENT_SCRAPE_MESSAGE.CLOSE_KONK, requestId, konk },
    BTW_CLIENT_SCRAPE_MESSAGE.CLOSE_KONK_RESULT,
    requestId,
    CLOSE_TIMEOUT_MS,
  );
  return Boolean(result?.ok);
}
