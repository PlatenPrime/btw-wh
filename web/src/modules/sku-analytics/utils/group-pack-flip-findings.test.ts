import type {
  PackFlipFindingDto,
  PackFlipsPayload,
} from "@/modules/sku-analytics/api/types";
import { describe, expect, it } from "vitest";
import {
  countPackFlipPlateaus,
  filterPackFlipPlateaus,
  groupPackFlipFindings,
} from "./group-pack-flip-findings";

function finding(
  overrides: Partial<PackFlipFindingDto> &
    Pick<PackFlipFindingDto, "productId" | "date" | "kind">,
): PackFlipFindingDto {
  return {
    skuId: "sku-1",
    title: "Кулька",
    url: "",
    imageUrl: "",
    neighborDate: "2026-01-01",
    factor: 10,
    from: { stock: 100, price: 5 },
    ...overrides,
  };
}

function payload(partial: Partial<PackFlipsPayload>): PackFlipsPayload {
  return {
    konkName: "dojdevik",
    dates: [],
    patched: [],
    priceOnly: [],
    ambiguous: [],
    ...partial,
  };
}

describe("groupPackFlipFindings", () => {
  it("groups plateau days of the same SKU segment into one row", () => {
    const groups = groupPackFlipFindings(
      payload({
        patched: [
          finding({
            productId: "dojdevik-1",
            date: "2026-03-02",
            kind: "inverse",
            segmentDateFrom: "2026-03-02",
            segmentDateTo: "2026-03-04",
            suggestedAnchorDates: ["2026-03-01", "2026-03-05"],
          }),
          finding({
            productId: "dojdevik-1",
            date: "2026-03-03",
            kind: "inverse",
            segmentDateFrom: "2026-03-02",
            segmentDateTo: "2026-03-04",
            suggestedAnchorDates: ["2026-03-01", "2026-03-05"],
            patched: { stock: 10, price: 50 },
          }),
        ],
      }),
    );

    expect(groups).toHaveLength(1);
    expect(groups[0]?.datesInWindow).toEqual(["2026-03-02", "2026-03-03"]);
    expect(groups[0]?.samplePatched).toEqual({ stock: 10, price: 50 });
    expect(groups[0]?.suggestedAnchorDates).toEqual([
      "2026-03-01",
      "2026-03-05",
    ]);
  });

  it("falls back to skuId+kind when segment fields are missing", () => {
    const groups = groupPackFlipFindings(
      payload({
        patched: [
          finding({
            productId: "dojdevik-1",
            date: "2026-03-02",
            kind: "inverse",
          }),
          finding({
            productId: "dojdevik-1",
            date: "2026-03-03",
            kind: "inverse",
          }),
        ],
      }),
    );

    expect(groups).toHaveLength(1);
    expect(groups[0]?.segmentDateFrom).toBe("2026-03-02");
    expect(groups[0]?.segmentDateTo).toBe("2026-03-03");
  });

  it("counts and filters plateaus by kind and search", () => {
    const groups = groupPackFlipFindings(
      payload({
        patched: [
          finding({
            productId: "dojdevik-1",
            date: "2026-03-02",
            kind: "inverse",
            title: "Синя кулька",
          }),
        ],
        priceOnly: [
          finding({
            productId: "dojdevik-2",
            skuId: "sku-2",
            date: "2026-03-02",
            kind: "price-only",
            title: "Червона стрічка",
          }),
        ],
      }),
    );

    expect(countPackFlipPlateaus(groups)).toEqual({
      inverse: 1,
      priceOnly: 1,
      ambiguous: 0,
    });
    expect(filterPackFlipPlateaus(groups, "price-only", "")).toHaveLength(1);
    expect(filterPackFlipPlateaus(groups, "all", "стрічка")).toHaveLength(1);
  });
});
