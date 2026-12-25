/**
 * Веб-сторона контракту повідомлень з Chrome-розширенням `btw-client-scrape`.
 * Синхронізувати з `extensions/btw-client-scrape/protocol.js`.
 */

export const BTW_CLIENT_SCRAPE_MESSAGE = {
  PING: "BTW_CLIENT_SCRAPE_PING",
  PONG: "BTW_CLIENT_SCRAPE_PONG",
  GET_STATUS: "BTW_CLIENT_SCRAPE_GET_STATUS",
  STATUS: "BTW_CLIENT_SCRAPE_STATUS",
  CAPTURE_PRODUCT: "BTW_CLIENT_SCRAPE_CAPTURE_PRODUCT",
  CAPTURE_LISTING: "BTW_CLIENT_SCRAPE_CAPTURE_LISTING",
  CAPTURE_RESULT: "BTW_CLIENT_SCRAPE_CAPTURE_RESULT",
  CLOSE_KONK: "BTW_CLIENT_SCRAPE_CLOSE_KONK",
  CLOSE_KONK_RESULT: "BTW_CLIENT_SCRAPE_CLOSE_KONK_RESULT",
} as const;

export type BtwClientScrapeMessageType =
  (typeof BTW_CLIENT_SCRAPE_MESSAGE)[keyof typeof BTW_CLIENT_SCRAPE_MESSAGE];

export type ClientScrapeKonkName = "air" | "balun" | "dojdevik";
export type ClientScrapeMode = "compensate" | "fill";

export interface ClientScrapeCartOutcome {
  quantity: number;
  graphqlPrice: number | null;
}

export interface ClientScrapeAirListingProduct {
  productId: string;
  title: string;
  url: string;
  imageUrl: string;
}

export interface ClientScrapeProductCapture {
  html: string;
  sourceUrl: string;
  cart?: ClientScrapeCartOutcome;
  oos?: boolean;
}

export interface ClientScrapeListingCapture {
  pageUrl: string;
  html?: string;
  hasListingMarkup?: boolean;
  products?: ClientScrapeAirListingProduct[];
  nextPageUrl?: string | null;
}

export interface ClientScrapeTabStatus {
  konk: ClientScrapeKonkName;
  tabOpen: boolean;
  htmlTabOpen?: boolean;
  cartTabOpen?: boolean;
  busy: boolean;
}

export interface ClientScrapeStatusPayload {
  tabs: ClientScrapeTabStatus[];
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

export interface ClientScrapeCaptureResultMessage {
  type: typeof BTW_CLIENT_SCRAPE_MESSAGE.CAPTURE_RESULT;
  requestId: string;
  ok: boolean;
  rateLimited?: boolean;
  captchaRequired?: boolean;
  data?: ClientScrapeProductCapture | ClientScrapeListingCapture;
  error?: { code: string; message: string };
}

export interface ClientScrapeCloseKonkResultMessage {
  type: typeof BTW_CLIENT_SCRAPE_MESSAGE.CLOSE_KONK_RESULT;
  requestId: string;
  ok: boolean;
}

export type ClientScrapeInboundMessage =
  | ClientScrapePongMessage
  | ClientScrapeStatusMessage
  | ClientScrapeCaptureResultMessage
  | ClientScrapeCloseKonkResultMessage;
