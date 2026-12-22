import { SERVER_URL } from "@/constants/server";
import { getItem } from "@/utils/localStorage";
import {
  BTW_CLIENT_SCRAPE_MESSAGE,
  type ClientScrapeDoneMessage,
  type ClientScrapeInboundMessage,
  type ClientScrapeKonkName,
  type ClientScrapeLogMessage,
  type ClientScrapePongMessage,
  type ClientScrapeProgressMessage,
  type ClientScrapeStartResultMessage,
  type ClientScrapeStatusMessage,
  type ClientScrapeStatusPayload,
  type ClientScrapeStopResultMessage,
} from "@/lib/client-scrape/protocol";

const PING_TIMEOUT_MS = 1_500;
const REQUEST_TIMEOUT_MS = 8_000;

function createRequestId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `scrape-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function isInboundMessage(value: unknown): value is ClientScrapeInboundMessage {
  if (!value || typeof value !== "object") return false;
  const type = (value as { type?: unknown }).type;
  return (
    typeof type === "string" && type.startsWith("BTW_CLIENT_SCRAPE_")
  );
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

export function getClientScrapeApiBase(): string {
  return SERVER_URL.replace(/\/api\/?$/i, "").replace(/\/+$/, "");
}

export function getClientScrapeJwt(): string {
  return getItem("auth_token") ?? "";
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
  timeoutMs: number = REQUEST_TIMEOUT_MS,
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

export interface StartClientScrapeParams {
  konkName: ClientScrapeKonkName;
  apiBase?: string;
  jwt?: string;
}

export async function startClientScrapeCompensation(
  params: StartClientScrapeParams,
): Promise<ClientScrapeStartResultMessage | null> {
  const requestId = createRequestId();
  return postAndAwait<ClientScrapeStartResultMessage>(
    {
      type: BTW_CLIENT_SCRAPE_MESSAGE.START_COMPENSATION,
      requestId,
      konkName: params.konkName,
      apiBase: params.apiBase ?? getClientScrapeApiBase(),
      jwt: params.jwt ?? getClientScrapeJwt(),
    },
    BTW_CLIENT_SCRAPE_MESSAGE.START_RESULT,
    requestId,
    REQUEST_TIMEOUT_MS,
  );
}

export async function startClientScrapeFill(
  params: StartClientScrapeParams,
): Promise<ClientScrapeStartResultMessage | null> {
  const requestId = createRequestId();
  return postAndAwait<ClientScrapeStartResultMessage>(
    {
      type: BTW_CLIENT_SCRAPE_MESSAGE.START_FILL,
      requestId,
      konkName: params.konkName,
      apiBase: params.apiBase ?? getClientScrapeApiBase(),
      jwt: params.jwt ?? getClientScrapeJwt(),
    },
    BTW_CLIENT_SCRAPE_MESSAGE.START_RESULT,
    requestId,
    REQUEST_TIMEOUT_MS,
  );
}

export async function stopClientScrape(
  konkName: ClientScrapeKonkName | "all",
): Promise<ClientScrapeStopResultMessage | null> {
  const requestId = createRequestId();
  return postAndAwait<ClientScrapeStopResultMessage>(
    {
      type: BTW_CLIENT_SCRAPE_MESSAGE.STOP,
      requestId,
      konkName,
    },
    BTW_CLIENT_SCRAPE_MESSAGE.STOP_RESULT,
    requestId,
    REQUEST_TIMEOUT_MS,
  );
}

export interface ClientScrapeEventHandlers {
  onProgress?: (message: ClientScrapeProgressMessage) => void;
  onLog?: (message: ClientScrapeLogMessage) => void;
  onDone?: (message: ClientScrapeDoneMessage) => void;
}

export function subscribeClientScrapeEvents(
  handlers: ClientScrapeEventHandlers,
): () => void {
  const onMessage = (event: MessageEvent) => {
    if (event.source !== window) return;
    if (!isInboundMessage(event.data)) return;
    const data = event.data;
    if (data.type === BTW_CLIENT_SCRAPE_MESSAGE.PROGRESS) {
      handlers.onProgress?.(data as ClientScrapeProgressMessage);
      return;
    }
    if (data.type === BTW_CLIENT_SCRAPE_MESSAGE.LOG) {
      handlers.onLog?.(data as ClientScrapeLogMessage);
      return;
    }
    if (data.type === BTW_CLIENT_SCRAPE_MESSAGE.DONE) {
      handlers.onDone?.(data as ClientScrapeDoneMessage);
    }
  };

  window.addEventListener("message", onMessage);
  return () => window.removeEventListener("message", onMessage);
}
