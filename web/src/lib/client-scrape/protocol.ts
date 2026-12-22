/**
 * Веб-сторона контракту повідомлень з Chrome-розширенням `btw-client-scrape`.
 * Синхронізувати з `extensions/btw-client-scrape/protocol.js`.
 */

export const BTW_CLIENT_SCRAPE_MESSAGE = {
  PING: "BTW_CLIENT_SCRAPE_PING",
  PONG: "BTW_CLIENT_SCRAPE_PONG",
  GET_STATUS: "BTW_CLIENT_SCRAPE_GET_STATUS",
  STATUS: "BTW_CLIENT_SCRAPE_STATUS",
  START_COMPENSATION: "BTW_CLIENT_SCRAPE_START_COMPENSATION",
  START_FILL: "BTW_CLIENT_SCRAPE_START_FILL",
  START_RESULT: "BTW_CLIENT_SCRAPE_START_RESULT",
  STOP: "BTW_CLIENT_SCRAPE_STOP",
  STOP_RESULT: "BTW_CLIENT_SCRAPE_STOP_RESULT",
  PROGRESS: "BTW_CLIENT_SCRAPE_PROGRESS",
  LOG: "BTW_CLIENT_SCRAPE_LOG",
  DONE: "BTW_CLIENT_SCRAPE_DONE",
} as const;

export type BtwClientScrapeMessageType =
  (typeof BTW_CLIENT_SCRAPE_MESSAGE)[keyof typeof BTW_CLIENT_SCRAPE_MESSAGE];

export type ClientScrapeKonkName = "air" | "balun" | "dojdevik";
export type ClientScrapeMode = "compensate" | "fill";
export type ClientScrapeLogLevel = "info" | "ok" | "warn" | "error";

export interface ClientScrapeWorkerStatus {
  konk: ClientScrapeKonkName;
  mode: ClientScrapeMode;
  running: boolean;
  total: number;
  index: number;
  saved: number;
  skipped: number;
  error: number;
  currentTitle: string;
  currentId: string;
  pauseUntil: number | null;
  pageIndex: number;
}

export interface ClientScrapeStatusPayload {
  workers: ClientScrapeWorkerStatus[];
  anyRunning: boolean;
}

export interface ClientScrapeLogPayload {
  level: ClientScrapeLogLevel;
  message: string;
  konk: ClientScrapeKonkName | null;
  mode: ClientScrapeMode | null;
  code: string | null;
}

export interface ClientScrapeDonePayload {
  konk: ClientScrapeKonkName;
  mode: ClientScrapeMode;
  stopped: boolean;
  saved: number;
  skipped: number;
  error: number;
}

export interface ClientScrapeRequestMessage {
  type: BtwClientScrapeMessageType;
  requestId: string;
  konkName?: ClientScrapeKonkName | "all";
  apiBase?: string;
  jwt?: string;
}

export interface ClientScrapePongMessage {
  type: typeof BTW_CLIENT_SCRAPE_MESSAGE.PONG;
  requestId: string;
  ok: boolean;
  error?: { code: string; message: string };
}

export interface ClientScrapeStatusMessage {
  type: typeof BTW_CLIENT_SCRAPE_MESSAGE.STATUS;
  requestId: string;
  ok: boolean;
  data?: ClientScrapeStatusPayload;
}

export interface ClientScrapeStartResultMessage {
  type: typeof BTW_CLIENT_SCRAPE_MESSAGE.START_RESULT;
  requestId: string;
  ok: boolean;
  code?: string;
  message?: string;
  started?: ClientScrapeKonkName[];
  busy?: ClientScrapeKonkName[];
}

export interface ClientScrapeStopResultMessage {
  type: typeof BTW_CLIENT_SCRAPE_MESSAGE.STOP_RESULT;
  requestId: string;
  ok: boolean;
  stopped?: ClientScrapeKonkName[];
}

export interface ClientScrapeProgressMessage {
  type: typeof BTW_CLIENT_SCRAPE_MESSAGE.PROGRESS;
  payload: ClientScrapeWorkerStatus;
}

export interface ClientScrapeLogMessage {
  type: typeof BTW_CLIENT_SCRAPE_MESSAGE.LOG;
  payload: ClientScrapeLogPayload;
}

export interface ClientScrapeDoneMessage {
  type: typeof BTW_CLIENT_SCRAPE_MESSAGE.DONE;
  payload: ClientScrapeDonePayload;
}

export type ClientScrapeInboundMessage =
  | ClientScrapePongMessage
  | ClientScrapeStatusMessage
  | ClientScrapeStartResultMessage
  | ClientScrapeStopResultMessage
  | ClientScrapeProgressMessage
  | ClientScrapeLogMessage
  | ClientScrapeDoneMessage
  | {
      type: typeof BTW_CLIENT_SCRAPE_MESSAGE.STATUS;
      data?: ClientScrapeStatusPayload;
    };
