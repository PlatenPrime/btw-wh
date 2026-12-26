const NOT_FOUND_RE = /помилка\s*404|ошибка\s*404/i;

function query(doc, selector) {
  return doc && typeof doc.querySelector === "function" ? doc.querySelector(selector) : null;
}

function documentText(doc) {
  if (!doc) return "";
  const title = String(doc.title || "");
  const bodyText =
    doc.body && typeof doc.body.innerText === "string"
      ? doc.body.innerText
      : String((doc.body && doc.body.textContent) || "");
  return `${title} ${bodyText}`;
}

export function isHttpNotFound(status) {
  const code = Number(status);
  return code === 404 || code === 410;
}

export function readNavigationHttpStatus() {
  try {
    const entries =
      typeof performance !== "undefined" && typeof performance.getEntriesByType === "function"
        ? performance.getEntriesByType("navigation")
        : [];
    const entry = entries && entries[0];
    return entry && typeof entry.responseStatus === "number" ? entry.responseStatus : undefined;
  } catch {
    return undefined;
  }
}

/** Карточка Prom company site: цена, имя или presence именно товарного блока, не gallery 404. */
export function hasPromProductCard(doc) {
  return Boolean(
    query(doc, '[data-qaid="product_price"]') ||
      query(doc, '[data-qaid="product_name"]') ||
      query(doc, 'li[data-qaid="presence_data"]'),
  );
}

export function isPromNotFoundDocument(doc) {
  if (!doc || hasPromProductCard(doc)) {
    return false;
  }
  return NOT_FOUND_RE.test(documentText(doc));
}

export function hasAirProductCard(doc) {
  return Boolean(
    query(doc, "#max-product-quantity") ||
      query(doc, ".us-price-actual") ||
      query(doc, ".us-price-new") ||
      query(doc, ".us-product-info-code"),
  );
}

export function isAirNotFoundDocument(doc) {
  if (!doc || hasAirProductCard(doc)) {
    return false;
  }
  return NOT_FOUND_RE.test(documentText(doc));
}
