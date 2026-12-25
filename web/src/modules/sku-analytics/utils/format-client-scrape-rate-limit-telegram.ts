import type {
  ClientScrapeKonkName,
  ClientScrapeMode,
} from "@/lib/client-scrape";

export type ClientScrapeRateLimitSource = "storefront" | "api";

export interface ClientScrapeRateLimitTelegramInput {
  konk: ClientScrapeKonkName;
  mode: ClientScrapeMode;
  title: string;
  url: string;
  remaining: number;
  source: ClientScrapeRateLimitSource;
}

const MODE_LABEL: Record<ClientScrapeMode, string> = {
  compensate: "компенсація зрізу",
  fill: "fill груп",
};

const SOURCE_LABEL: Record<ClientScrapeRateLimitSource, string> = {
  storefront: "вітрина",
  api: "API",
};

export function formatClientScrapeRateLimitTelegram(
  input: ClientScrapeRateLimitTelegramInput,
): string {
  const itemLabel = input.mode === "fill" ? "Група" : "SKU";
  return [
    `429 client-scrape — ${input.konk}`,
    `Режим: ${MODE_LABEL[input.mode]}`,
    `${itemLabel}: ${input.title}`,
    `URL: ${input.url}`,
    `Залишилось: ${input.remaining}`,
    `Джерело: ${SOURCE_LABEL[input.source]}`,
    "Пауза: ~15–30 хв, потім повтор тієї ж позиції",
  ].join("\n");
}
