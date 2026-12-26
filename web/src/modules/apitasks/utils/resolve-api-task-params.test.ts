import { describe, expect, it } from "vitest";
import { resolveApiTaskParams } from "./resolve-api-task-params";

describe("resolveApiTaskParams", () => {
  it("returns dto params when they are an object", () => {
    expect(
      resolveApiTaskParams(
        { params: { konkName: "perfect" } },
        { konkName: "other" },
      ),
    ).toEqual({ konkName: "perfect" });
  });

  it("falls back when dto params are missing", () => {
    expect(
      resolveApiTaskParams({ params: undefined as never }, { skuId: "1" }),
    ).toEqual({
      skuId: "1",
    });
  });

  it("returns empty object when neither source is usable", () => {
    expect(resolveApiTaskParams({ params: undefined as never })).toEqual({});
  });
});
