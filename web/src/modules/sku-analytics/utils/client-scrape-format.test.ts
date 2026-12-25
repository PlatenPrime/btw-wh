import { describe, expect, it } from "vitest";
import {
  formatClientScrapeEta,
  resolveClientScrapePagesPerHour,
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
