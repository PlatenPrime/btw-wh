import { describe, expect, it } from "vitest";
import {
  getChartDateRangeDayCount,
  getPreviousChartDateRange,
  matchChartDateRangePreset,
} from "@/lib/chart-date-range";

describe("chart-date-range", () => {
  it("counts inclusive days", () => {
    expect(getChartDateRangeDayCount("2026-12-20", "2027-01-02")).toBe(14);
  });

  it("builds previous window of the same length", () => {
    expect(getPreviousChartDateRange("2026-12-20", "2027-01-02")).toEqual({
      dateFrom: "2026-12-06",
      dateTo: "2026-12-19",
    });
  });

  it("matches last-days presets only when the range ends today", () => {
    expect(matchChartDateRangePreset("2020-01-01", "2020-01-14")).toBeNull();
  });
});
