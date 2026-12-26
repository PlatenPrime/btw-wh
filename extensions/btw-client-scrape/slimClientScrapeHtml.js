/**
 * Срезает HTML client-scrape до узлов, которые читают серверные парсеры.
 * Селекторы держать в синхроне с:
 * - browser/air/utils/air-product-page-from-html/readAirProductFromHtml.ts
 * - browser/promua/read-promua-client-slice-from-html/readPromUaClientSliceFromHtml.ts
 * - browser/dojdevik/utils/extract-dojdevik-pack-count/extractDojdevikPackCount.ts
 * - browser/group-pages/utils/parsePromUaGroupListingProducts.ts
 * - browser/group-pages/utils/crawlHtmlGroupListingPages.ts
 */

const EMPTY_HTML = "<html></html>";
const PACK_DESCRIPTION_RE = /Кількість\s+в\s+упаковці\s+(\d+)\s*шт/i;
const DOCUMENT_POSITION_FOLLOWING = 4;

function wrapHtml(inner, head = "") {
  const body = String(inner || "").trim();
  const headHtml = String(head || "").trim();
  if (!body && !headHtml) {
    return EMPTY_HTML;
  }
  const headTag = headHtml ? `<head>${headHtml}</head>` : "";
  return `<html>${headTag}<body>${body}</body></html>`;
}

function nodeHtml(node) {
  return node && typeof node.outerHTML === "string" ? node.outerHTML : "";
}

function first(doc, selector) {
  return doc && typeof doc.querySelector === "function" ? doc.querySelector(selector) : null;
}

function all(doc, selector) {
  if (!doc || typeof doc.querySelectorAll !== "function") {
    return [];
  }
  return Array.from(doc.querySelectorAll(selector));
}

function isFollowing(node, other) {
  if (!node || !other || node === other) {
    return false;
  }
  if (typeof node.compareDocumentPosition !== "function") {
    return false;
  }
  return Boolean(node.compareDocumentPosition(other) & DOCUMENT_POSITION_FOLLOWING);
}

function sortByDocumentOrder(items) {
  return items.slice().sort((left, right) => {
    if (left.node === right.node) {
      return 0;
    }
    if (isFollowing(left.node, right.node)) {
      return -1;
    }
    if (isFollowing(right.node, left.node)) {
      return 1;
    }
    return 0;
  });
}

function isInsideKept(node, kept) {
  return kept.some((item) => item.node && item.node !== node && item.node.contains?.(node));
}

function collectFragment(items, head = "") {
  const kept = [];
  for (const item of sortByDocumentOrder(items)) {
    if (!item || !item.html) {
      continue;
    }
    if (kept.some((prev) => prev.node === item.node)) {
      continue;
    }
    if (isInsideKept(item.node, kept)) {
      continue;
    }
    kept.push(item);
  }
  return wrapHtml(
    kept.map((item) => item.html).join(""),
    head,
  );
}

function pushFirst(items, doc, selector) {
  const node = first(doc, selector);
  if (!node) {
    return;
  }
  items.push({ node, html: nodeHtml(node) });
}

function attributePair(nameEl) {
  if (!nameEl) {
    return null;
  }
  const row = typeof nameEl.closest === "function" ? nameEl.closest("tr") : null;
  if (row && typeof row.querySelector === "function" && row.querySelector('[data-qaid="attribute_value"]')) {
    return { node: row, html: nodeHtml(row) };
  }
  const sibling = nameEl.nextElementSibling;
  if (sibling && sibling.getAttribute?.("data-qaid") === "attribute_value") {
    return {
      node: nameEl,
      html: `<tr>${nodeHtml(nameEl)}${nodeHtml(sibling)}</tr>`,
    };
  }
  return null;
}

function findSmallestMatchingNode(doc, regex) {
  const candidates = all(doc, "*");
  for (const el of candidates) {
    const text = String(el.textContent || "");
    if (!regex.test(text)) {
      continue;
    }
    const children = el.children ? Array.from(el.children) : [];
    const childMatches = children.some((child) => regex.test(String(child.textContent || "")));
    if (!childMatches) {
      return el;
    }
  }
  return null;
}

/** Карточка Prom: цена, presence, artikul, для Dojdevik ещё фасовка. */
export function slimPromProductHtml(doc) {
  const items = [];
  pushFirst(items, doc, "[data-analytics]");
  pushFirst(items, doc, '[data-qaid="product_price"]');
  pushFirst(items, doc, '[data-qaid="presence_data"]');
  pushFirst(items, doc, '[data-qaid="product_code"]');
  pushFirst(items, doc, '[data-qaid="product_name"]');
  pushFirst(items, doc, "h1");

  for (const nameEl of all(doc, '[data-qaid="attribute_name"]')) {
    const pair = attributePair(nameEl);
    if (pair) {
      items.push(pair);
    }
  }

  const packNode = findSmallestMatchingNode(doc, PACK_DESCRIPTION_RE);
  if (packNode) {
    items.push({ node: packNode, html: nodeHtml(packNode) });
  }

  return collectFragment(items);
}

/** Карточка Air: quantity, цена, artikul. */
export function slimAirProductHtml(doc) {
  const items = [];
  pushFirst(items, doc, "#max-product-quantity");
  const actualPrice = first(doc, ".us-price-actual");
  if (actualPrice) {
    items.push({ node: actualPrice, html: nodeHtml(actualPrice) });
  } else {
    pushFirst(items, doc, ".us-price-new");
  }
  pushFirst(items, doc, ".us-product-info-code");
  return collectFragment(items);
}

/** Листинг Prom: buy-button, product-block, link rel=next. */
export function slimPromListingHtml(doc) {
  const items = [];
  for (const button of all(doc, 'button[data-qaid="buy-button"][data-product-id]')) {
    items.push({ node: button, html: nodeHtml(button) });
  }
  for (const card of all(doc, 'li[data-qaid="product-block"]')) {
    items.push({ node: card, html: nodeHtml(card) });
  }
  return collectFragment(items, nodeHtml(first(doc, 'link[rel="next"]')));
}
