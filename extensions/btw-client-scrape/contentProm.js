import { isClientRateLimitedDocument } from "./detectClientRateLimit.js";
import {
  extractPromUaCsrfToken,
  extractPromUaProductId,
  hasPromUaListingMarkup,
  isPromUaHtmlOutOfStock,
} from "./parsePromUaPage.js";
import {
  parsePromUaAddProductResponse,
  parsePromUaChangeQuantityResponse,
} from "./parsePromUaCart.js";
import {
  ADD_PRODUCT_TO_CART_QUERY,
  CART_CHANGE_PRODUCT_QUANTITY_QUERY,
  PROMUA_CART_PROBE_QUANTITY,
  buildPromUaGraphqlUrl,
} from "./promUaGraphql.js";

const CSRF_WAIT_MS = 3_000;
const PRESENCE_WAIT_MS = 4_000;
const POLL_MS = 200;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function toGraphqlProductId(productId) {
  const numeric = Number(productId);
  return Number.isSafeInteger(numeric) ? numeric : productId;
}

function graphqlErrorText(body) {
  if (!body || typeof body !== "object" || !Array.isArray(body.errors)) {
    return "";
  }
  return body.errors
    .map((entry) => (entry && entry.message ? String(entry.message) : ""))
    .filter(Boolean)
    .join("; ");
}

function httpErrorCode(prefix, status, body) {
  const details = graphqlErrorText(body);
  return details ? `${prefix}_${status}: ${details}` : `${prefix}_${status}`;
}

async function waitForCsrfToken() {
  const started = Date.now();
  while (Date.now() - started < CSRF_WAIT_MS) {
    const token = extractPromUaCsrfToken(
      document.documentElement.outerHTML,
      document.cookie,
    );
    if (token) return token;
    await delay(POLL_MS);
  }
  return extractPromUaCsrfToken(
    document.documentElement.outerHTML,
    document.cookie,
  );
}

async function waitForPresenceNode() {
  const started = Date.now();
  while (Date.now() - started < PRESENCE_WAIT_MS) {
    if (document.querySelector('[data-qaid="presence_data"]')) {
      return;
    }
    await delay(POLL_MS);
  }
}

async function postGraphql(operationName, query, variables, csrfToken) {
  const origin = location.origin;
  const headers = {
    Accept: "application/json, text/plain, */*",
    "Content-Type": "application/json",
    "X-Language": "uk",
    "x-language": "uk",
    "X-Requested-With": "XMLHttpRequest",
    "x-web-device": "desktop",
  };
  if (csrfToken) {
    headers["x-csrftoken"] = csrfToken;
    headers["X-CSRFToken"] = csrfToken;
  }
  const res = await fetch(buildPromUaGraphqlUrl(origin, operationName), {
    method: "POST",
    credentials: "include",
    headers,
    body: JSON.stringify({ operationName, variables, query }),
  });
  const text = await res.text();
  let body = text;
  try {
    body = JSON.parse(text);
  } catch {
    /* keep text */
  }
  return { status: res.status, body };
}

async function removeCartItem({ productId, cartId, cartItemId, csrfToken }) {
  const payload = {
    source: "COMPANY_SITE",
    product_id: toGraphqlProductId(productId),
  };
  if (cartId) payload.cart_id = cartId;
  if (cartItemId) payload.cart_item_id = cartItemId;

  const headers = {
    Accept: "application/json, text/plain, */*",
    "Content-Type": "application/json",
    "X-Requested-With": "XMLHttpRequest",
  };
  if (csrfToken) {
    headers["X-CSRFToken"] = csrfToken;
    headers["x-csrftoken"] = csrfToken;
  }

  const res = await fetch("/remote/shopping_cart/remove_item", {
    method: "DELETE",
    credentials: "include",
    headers,
    body: JSON.stringify(payload),
  });
  return res.ok;
}

async function cleanupCart(productId, cartId, cartItemId, csrfToken) {
  const removed = await removeCartItem({
    productId,
    cartId,
    cartItemId,
    csrfToken,
  });
  if (removed) return true;
  return removeCartItem({ productId, cartId, cartItemId, csrfToken });
}

async function addProduct(productId, csrfToken) {
  return postGraphql(
    "AddProductToCart",
    ADD_PRODUCT_TO_CART_QUERY,
    {
      payload: {
        productId: toGraphqlProductId(productId),
        quantity: 1,
        source: "COMPANY_SITE",
      },
      viewerSource: "COMPANY_SITE",
    },
    csrfToken,
  );
}

async function probeCart(productId, csrfToken) {
  let addResp = await addProduct(productId, csrfToken);
  if (addResp.status === 429) {
    return { rateLimited: true };
  }

  let addResult =
    addResp.status < 400
      ? parsePromUaAddProductResponse(addResp.body, productId)
      : { kind: "error" };

  if (
    addResp.status < 400 &&
    addResult.kind === "error" &&
    addResp.body &&
    typeof addResp.body === "object" &&
    addResp.body.data &&
    addResp.body.data.cartAddProduct &&
    addResp.body.data.cartAddProduct.__typename === "ProductAlreadyInCartError"
  ) {
    await cleanupCart(productId, null, null, csrfToken);
    addResp = await addProduct(productId, csrfToken);
    if (addResp.status === 429) {
      return { rateLimited: true };
    }
    addResult =
      addResp.status < 400
        ? parsePromUaAddProductResponse(addResp.body, productId)
        : { kind: "error" };
  }

  if (addResp.status >= 400) {
    return { error: httpErrorCode("add_http", addResp.status, addResp.body) };
  }
  if (addResult.kind === "notOrderable") {
    return { cart: { quantity: 0, graphqlPrice: null } };
  }
  if (addResult.kind !== "success") {
    return { error: "add_not_success" };
  }

  const changeResp = await postGraphql(
    "CartChangeProductQuantity",
    CART_CHANGE_PRODUCT_QUANTITY_QUERY,
    {
      payload: {
        productId: toGraphqlProductId(productId),
        quantity: PROMUA_CART_PROBE_QUANTITY,
        source: "COMPANY_SITE",
      },
      cartId: addResult.cartId,
      source: "COMPANY_SITE",
    },
    csrfToken,
  );

  await cleanupCart(
    productId,
    addResult.cartId,
    addResult.cartItemId,
    csrfToken,
  );

  if (changeResp.status === 429) {
    return { rateLimited: true };
  }
  if (changeResp.status >= 400) {
    return {
      error: httpErrorCode("change_http", changeResp.status, changeResp.body),
    };
  }
  const changeResult = parsePromUaChangeQuantityResponse(
    changeResp.body,
    productId,
  );
  if (changeResult.kind !== "recalculated") {
    return { error: "change_not_recalculated" };
  }
  return {
    cart: {
      quantity: changeResult.quantity,
      graphqlPrice: changeResult.unitSellingPrice ?? addResult.unitSellingPrice,
    },
  };
}

async function scrapePromProduct() {
  await waitForPresenceNode();
  const html = document.documentElement.outerHTML;
  const sourceUrl = location.href;
  const productId = extractPromUaProductId(sourceUrl);
  if (!productId) {
    return { error: "missing_product_id", html, sourceUrl };
  }
  if (isPromUaHtmlOutOfStock(document)) {
    return { html, sourceUrl, oos: true };
  }
  const csrfToken = await waitForCsrfToken();
  const probe = await probeCart(productId, csrfToken);
  if (probe.rateLimited) {
    return { html, sourceUrl, rateLimited: true };
  }
  if (probe.error) {
    return { html, sourceUrl, error: probe.error };
  }
  return { html, sourceUrl, cart: probe.cart };
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (isClientRateLimitedDocument(document)) {
    sendResponse({ rateLimited: true, html: document.documentElement.outerHTML });
    return false;
  }
  if (message && message.type === "GET_LISTING_HTML") {
    sendResponse({
      html: document.documentElement.outerHTML,
      pageUrl: location.href,
      hasListingMarkup: hasPromUaListingMarkup(document),
    });
    return false;
  }
  if (message && message.type === "SCRAPE_PROM_PRODUCT") {
    scrapePromProduct()
      .then(sendResponse)
      .catch((err) => {
        sendResponse({
          error: err instanceof Error ? err.message : String(err),
          html: document.documentElement.outerHTML,
          sourceUrl: location.href,
        });
      });
    return true;
  }
  return false;
});
