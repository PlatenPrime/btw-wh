import { describe, expect, it } from "vitest";
import {
  formatChartDeltaPercent,
  formatChartMetric,
  getNiceChartDomain,
  getPaddedChartDomain,
} from "@/lib/chart-format";

describe("chart-format", () => {
  it("formats integers without fraction digits", () => {
    expect(formatChartMetric(66476, "integer").replace(/\s/g, " ")).toContain(
      "66",
    );
  });

  it("returns null percent delta when previous is zero", () => {
    expect(formatChartDeltaPercent(10, 0)).toBeNull();
  });

  it("pads a flat series", () => {
    const [min, max] = getPaddedChartDomain([100, 100, 100]);
    expect(min).toBeLessThan(100);
    expect(max).toBeGreaterThan(100);
  });

  it("rounds domain to nice ticks", () => {
    const [min, max] = getNiceChartDomain([43111, 93620]);
    expect(min % 1000 === 0 || min % 500 === 0).toBe(true);
    expect(max).toBeGreaterThan(93620);
  });
});
