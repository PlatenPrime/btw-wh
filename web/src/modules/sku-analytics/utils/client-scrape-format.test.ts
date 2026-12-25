import { describe, expect, it } from "vitest";
import {
  formatClientScrapeErrorText,
  formatClientScrapeEta,
  resolveClientScrapePagesPerHour,
  systemicClientScrapeErrorKey,
} from "./client-scrape-format";

describe("client scrape ETA", () => {
  it("falls back to 1000/h until the run has a stable sample", () => {
    expect(resolveClientScrapePagesPerHour(2, 10_000)).toBe(1000);
    expect(formatClientScrapeEta(500)).toBe("30 хв");
  });

  it("uses the actual run rate after a few SKU", () => {
    expect(resolveClientScrapePagesPerHour(10, 72_000)).toBe(500);
    expect(formatClientScrapeEta(500, 10, 72_000)).toBe("1,0 год");
  });
});

describe("client scrape error text", () => {
  it("does not duplicate identical code and message", () => {
    expect(
      formatClientScrapeErrorText("cart_list_failed", "cart_list_failed"),
    ).toBe("Не вдалося прочитати кошик Prom");
    expect(formatClientScrapeErrorText("FETCH_FAILED", "Failed to fetch")).toBe(
      "Запит до вітрини обірвався",
    );
    expect(
      formatClientScrapeErrorText("Failed to fetch", "Failed to fetch"),
    ).toBe("Запит до вітрини обірвався");
    expect(formatClientScrapeErrorText("PARSE_FAILED", "PARSE_FAILED")).toBe(
      "PARSE_FAILED",
    );
  });

  it("keeps cart list details after the human label", () => {
    expect(
      formatClientScrapeErrorText(
        "cart_list_failed",
        "cart_list_failed: 403 csrf",
      ),
    ).toBe("Не вдалося прочитати кошик Prom: cart_list_failed: 403 csrf");
  });

  it("detects systemic cart and network errors", () => {
    expect(
      systemicClientScrapeErrorKey("cart_list_failed", "cart_list_failed: 500"),
    ).toBe("cart_list_failed");
    expect(
      systemicClientScrapeErrorKey("FETCH_FAILED", "Failed to fetch"),
    ).toBe("FETCH_FAILED");
    expect(
      systemicClientScrapeErrorKey("EMPTY_HTML", "Порожній HTML картки"),
    ).toBe(null);
  });
});
