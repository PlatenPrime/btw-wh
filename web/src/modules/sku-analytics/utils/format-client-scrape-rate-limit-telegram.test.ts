import { describe, expect, it } from "vitest";
import { formatClientScrapeRateLimitTelegram } from "./format-client-scrape-rate-limit-telegram";

describe("formatClientScrapeRateLimitTelegram", () => {
  it("formats compensate storefront 429", () => {
    expect(
      formatClientScrapeRateLimitTelegram({
        konk: "balun",
        mode: "compensate",
        title: "Назва товару",
        url: "https://balun.com.ua/p1",
        remaining: 612,
        source: "storefront",
      }),
    ).toBe(
      [
        "429 client-scrape — balun",
        "Режим: компенсація зрізу",
        "SKU: Назва товару",
        "URL: https://balun.com.ua/p1",
        "Залишилось: 612",
        "Джерело: вітрина",
        "Пауза: ~15–30 хв, потім повтор тієї ж позиції",
      ].join("\n"),
    );
  });

  it("formats fill API 429", () => {
    expect(
      formatClientScrapeRateLimitTelegram({
        konk: "dojdevik",
        mode: "fill",
        title: "Група куль",
        url: "https://dojdevik.com.ua/g1/page_2",
        remaining: 14,
        source: "api",
      }),
    ).toBe(
      [
        "429 client-scrape — dojdevik",
        "Режим: fill груп",
        "Група: Група куль",
        "URL: https://dojdevik.com.ua/g1/page_2",
        "Залишилось: 14",
        "Джерело: API",
        "Пауза: ~15–30 хв, потім повтор тієї ж позиції",
      ].join("\n"),
    );
  });
});
