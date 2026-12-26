import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  slimAirProductHtml,
  slimPromListingHtml,
  slimPromProductHtml,
} from "./slimClientScrapeHtml.js";

const fixturesDir = join(
  dirname(fileURLToPath(import.meta.url)),
  "../../../btw-wh-server/src/modules/browser/dojdevik/sku-pages",
);

function documentFromHtml(html: string) {
  return new DOMParser().parseFromString(html, "text/html");
}

function fixtureHtml(name: string) {
  const raw = readFileSync(join(fixturesDir, name), "utf8");
  const htmlStart = raw.indexOf("<");
  return htmlStart >= 0 ? raw.slice(htmlStart) : raw;
}

function attrRow(name: string, value: string) {
  return (
    `<tr><td data-qaid="attribute_name">${name}</td>` +
    `<td data-qaid="attribute_value">${value}</td></tr>`
  );
}

describe("slimPromProductHtml", () => {
  it("keeps first parser nodes and drops page chrome", () => {
    const doc = documentFromHtml(`
      <html>
        <body>
          <script>window.noise = true</script>
          <div data-analytics='{"clerk":{"price_original":"1.46"}}'></div>
          <div data-analytics='{"clerk":{"price_original":"9.99"}}'></div>
          <span data-qaid="product_price" data-qaprice="1.46">1,46 ₴</span>
          <span data-qaid="product_price" data-qaprice="9.99">9,99 ₴</span>
          <li data-qaid="presence_data">Готово до відправки</li>
          <span data-qaid="product_code" title="01729">01729</span>
          <aside>sidebar menu</aside>
        </body>
      </html>
    `);

    const slim = slimPromProductHtml(doc);
    expect(slim).toContain("price_original");
    expect(slim).toContain("1.46");
    expect(slim).not.toContain("9.99");
    expect(slim).toContain('data-qaid="product_price"');
    expect(slim).toContain('data-qaid="presence_data"');
    expect(slim).toContain('title="01729"');
    expect(slim).not.toContain("window.noise");
    expect(slim).not.toContain("sidebar menu");
  });

  it("keeps dojdevik pack attrs as table rows", () => {
    const doc = documentFromHtml(`
      <html><body>
        <h1><span data-qaid="product_name">Кульки (10 шт)</span></h1>
        <span data-qaid="product_price">17 ₴</span>
        <table>
          ${attrRow("Кількість в пачці.", "100")}
          ${attrRow("Кількість у коробці", "500")}
        </table>
        <div class="related">Рекомендуємо (6 шт)</div>
      </body></html>
    `);

    const slim = slimPromProductHtml(doc);
    expect(slim).toMatch(
      /data-qaid="attribute_name"[^>]*>Кількість в пачці\.<\/td>\s*<td[^>]*data-qaid="attribute_value"[^>]*>100<\/td>/,
    );
    expect(slim).toContain("Кульки (10 шт)");
    expect(slim).not.toContain("Рекомендуємо");
  });

  it("keeps pack size from description heading", () => {
    const doc = documentFromHtml(`
      <html><body>
        <span data-qaid="product_price">17 ₴</span>
        <div data-qaid="product_description">
          <h3>Кількість в упаковці 100 шт.</h3>
          <p>Довгий опис, який не потрібен парсеру.</p>
        </div>
      </body></html>
    `);

    const slim = slimPromProductHtml(doc);
    expect(slim).toContain("Кількість в упаковці 100 шт.");
    expect(slim).not.toContain("Довгий опис");
  });

  it("slims a real dojdevik card and keeps pack sources", () => {
    const full = fixtureHtml("sku-page.txt");
    const slim = slimPromProductHtml(documentFromHtml(full));

    expect(slim.length).toBeLessThan(full.length / 4);
    expect(slim).toContain('data-qaid="product_price"');
    expect(slim).toContain('data-qaid="presence_data"');
    expect(slim).toContain('data-qaid="product_code"');
    expect(slim).toContain("Кількість в пачці.");
    expect(slim).toContain("Кількість в упаковці 100 шт.");
    expect(slim).not.toContain("b-sidebar");
    expect(slim).not.toContain("related_products_block");
  });
});

describe("slimAirProductHtml", () => {
  it("keeps quantity, actual price and code", () => {
    const doc = documentFromHtml(`
      <html><body>
        <header>menu</header>
        <input id="max-product-quantity" value="12" />
        <div class="us-price-actual">1 250 грн</div>
        <div class="us-price-new">999 грн</div>
        <div class="us-product-info-code">AB-1</div>
        <script>tracker()</script>
      </body></html>
    `);

    const slim = slimAirProductHtml(doc);
    expect(slim).toContain('id="max-product-quantity"');
    expect(slim).toContain('value="12"');
    expect(slim).toContain("us-price-actual");
    expect(slim).toContain("1 250 грн");
    expect(slim).not.toContain("us-price-new");
    expect(slim).toContain("AB-1");
    expect(slim).not.toContain("tracker()");
    expect(slim).not.toContain("<header>");
  });

  it("falls back to us-price-new when actual price is missing", () => {
    const doc = documentFromHtml(`
      <html><body>
        <input id="max-product-quantity" value="0" />
        <div class="us-price-new">80 грн</div>
      </body></html>
    `);

    expect(slimAirProductHtml(doc)).toContain("80 грн");
  });
});

describe("slimPromListingHtml", () => {
  it("keeps buy buttons, product cards and rel=next", () => {
    const doc = documentFromHtml(`
      <html>
        <head><link rel="next" href="/ua/g1/page_2" /></head>
        <body>
          <nav>catalog menu</nav>
          <button
            data-qaid="buy-button"
            data-product-id="11"
            data-product-name="Ball"
            data-product-url="/ua/p11.html"
            data-product-big-picture="https://img/11.jpg"
          >Купити</button>
          <li data-qaid="product-block" data-product-id="22">
            <a class="b-product-gallery__title" href="/ua/p22.html">OOS ball</a>
            <a class="b-product-gallery__image-link" href="/ua/p22.html">
              <img src="https://img/22.jpg" />
            </a>
          </li>
          <footer>phones</footer>
        </body>
      </html>
    `);

    const slim = slimPromListingHtml(doc);
    const parsed = documentFromHtml(slim);
    expect(parsed.querySelector('head > link[rel="next"]')?.getAttribute("href")).toBe(
      "/ua/g1/page_2",
    );
    expect(parsed.querySelector('body link[rel="next"]')).toBeNull();
    expect(slim).toContain('data-product-id="11"');
    expect(slim).toContain('data-product-name="Ball"');
    expect(slim).toContain('data-product-id="22"');
    expect(slim).toContain("OOS ball");
    expect(slim).not.toContain("catalog menu");
    expect(slim).not.toContain("phones");
  });
});
