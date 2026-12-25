import { describe, expect, it } from "vitest";
import { isClientCaptchaDocument } from "./detectClientCaptcha.js";

function fakeDoc({
  title = "",
  heading = "",
  recaptcha = false,
  product = false,
  body = "",
} = {}) {
  return {
    title,
    body: { innerText: body, textContent: body },
    querySelector(selector) {
      if (selector === "h1") {
        return heading ? { textContent: heading } : null;
      }
      if (String(selector).includes("recaptcha") || String(selector).includes("captcha")) {
        return recaptcha ? {} : null;
      }
      if (
        selector === '[data-qaid="presence_data"]' ||
        selector === "#max-product-quantity" ||
        selector === 'li[data-qaid="product-block"]'
      ) {
        return product ? {} : null;
      }
      return null;
    },
  };
}

describe("detectClientCaptcha", () => {
  it("detects IPS captcha url", () => {
    expect(isClientCaptchaDocument(fakeDoc(), "https://balun.com.ua/_ips/check_captcha")).toBe(
      true,
    );
  });

  it("detects bot protection heading", () => {
    expect(
      isClientCaptchaDocument(fakeDoc({ title: "Bot protection", heading: "Bot protection" })),
    ).toBe(true);
  });

  it("detects recaptcha wall without product markup", () => {
    expect(
      isClientCaptchaDocument(fakeDoc({ recaptcha: true, heading: "Я не робот" })),
    ).toBe(true);
  });

  it("detects bot protection body text without product markup", () => {
    expect(
      isClientCaptchaDocument(fakeDoc({ body: "Bot protection. Я не робот" })),
    ).toBe(true);
  });

  it("ignores a normal product page", () => {
    expect(
      isClientCaptchaDocument(
        fakeDoc({ title: "Серветки", product: true }),
        "https://balun.com.ua/ua/p1.html",
      ),
    ).toBe(false);
  });
});
