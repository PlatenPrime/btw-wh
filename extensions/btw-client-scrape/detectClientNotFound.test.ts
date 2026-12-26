import { describe, expect, it } from "vitest";
import {
  hasPromProductCard,
  isAirNotFoundDocument,
  isHttpNotFound,
  isPromNotFoundDocument,
} from "./detectClientNotFound.js";

function fakeDoc({
  title = "",
  text = "",
  selectors = {},
}: {
  title?: string;
  text?: string;
  selectors?: Record<string, unknown>;
}) {
  return {
    title,
    body: { innerText: text, textContent: text },
    querySelector: (selector: string) => selectors[selector] ?? null,
  };
}

describe("detectClientNotFound", () => {
  it("detects HTTP 404/410", () => {
    expect(isHttpNotFound(404)).toBe(true);
    expect(isHttpNotFound(410)).toBe(true);
    expect(isHttpNotFound(200)).toBe(false);
  });

  it("treats Prom 404 recommendations as missing card", () => {
    const doc = fakeDoc({
      title: "Ваш Комфорт",
      text: "Помилка 404 В наявності",
      selectors: {
        '[data-qaid="presence_data"]': { tagName: "SPAN" },
      },
    });
    expect(hasPromProductCard(doc)).toBe(false);
    expect(isPromNotFoundDocument(doc)).toBe(true);
  });

  it("does not treat a live Prom card as 404", () => {
    const doc = fakeDoc({
      title: "Gemar",
      text: "Помилка в описі",
      selectors: {
        '[data-qaid="product_price"]': { tagName: "SPAN" },
        'li[data-qaid="presence_data"]': { tagName: "LI" },
      },
    });
    expect(hasPromProductCard(doc)).toBe(true);
    expect(isPromNotFoundDocument(doc)).toBe(false);
  });

  it("detects Air 404 without product nodes", () => {
    expect(
      isAirNotFoundDocument(
        fakeDoc({
          title: "Air",
          text: "Ошибка 404",
        }),
      ),
    ).toBe(true);
    expect(
      isAirNotFoundDocument(
        fakeDoc({
          title: "Air",
          text: "Ошибка 404",
          selectors: { "#max-product-quantity": { tagName: "INPUT" } },
        }),
      ),
    ).toBe(false);
  });
});
