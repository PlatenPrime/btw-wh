import { isClientCaptchaDocument } from "./detectClientCaptcha.js";
import { isClientRateLimitedDocument } from "./detectClientRateLimit.js";
import {
  extractPromUaCsrfToken,
  extractPromUaProductId,
  hasPromUaListingMarkup,
  isPromUaHtmlOutOfStock,
} from "./parsePromUaPage.js";
import {
  hasPromUaCartListPayload,
  isPromUaCartItemsLimitReached,
  parsePromUaAddProductResponse,
  parsePromUaCartList,
  parsePromUaChangeQuantityResponse,
} from "./parsePromUaCart.js";
import {
  ADD_PRODUCT_TO_CART_QUERY,
  CART_CHANGE_PRODUCT_QUANTITY_QUERY,
  PROMUA_CART_LIST_VIEW_PATH,
  PROMUA_CART_PROBE_QUANTITY,
  PROMUA_CART_REMOVE_QUANTITY,
  buildPromUaGraphqlUrl,
} from "./promUaGraphql.js";
import { slimPromListingHtml, slimPromProductHtml } from "./slimClientScrapeHtml.js";
import {
  hasPromProductCard,
  isHttpNotFound,
  isPromNotFoundDocument,
  readNavigationHttpStatus,
} from "./detectClientNotFound.js";

const CSRF_WAIT_MS = 3_000;
const PRESENCE_WAIT_MS = 4_000;
const POLL_MS = 200;
const CART_SWEEP_PASSES = 3;
const FETCH_RETRY_DELAY_MS = 300;

let cartKnownEmpty = false;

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
    if (isClientCaptchaDocument(document, location.href)) {
      return undefined;
    }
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

function isPromPageNotFound() {
  return isHttpNotFound(readNavigationHttpStatus()) || isPromNotFoundDocument(document);
}

function isPromProductMarkupReady() {
  return Boolean(
    hasPromProductCard(document) ||
      isPromPageNotFound() ||
      isClientCaptchaDocument(document, location.href),
  );
}

async function waitForPresenceNode() {
  const started = Date.now();
  while (Date.now() - started < PRESENCE_WAIT_MS) {
    if (isPromProductMarkupReady()) {
      return;
    }
    await delay(POLL_MS);
  }
}

function isFailedToFetch(error) {
  const message = error instanceof Error ? error.message : String(error || "");
  return /failed to fetch|networkerror|load failed/i.test(message);
}

async function waitForDocumentReady() {
  if (document.readyState === "complete") return;
  const started = Date.now();
  while (document.readyState !== "complete" && Date.now() - started < 2_000) {
    await delay(POLL_MS);
  }
}

async function fetchWithRetry(url, init) {
  try {
    return await fetch(url, init);
  } catch (error) {
    if (!isFailedToFetch(error)) throw error;
    await waitForDocumentReady();
    await delay(FETCH_RETRY_DELAY_MS);
    return fetch(url, init);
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
  const res = await fetchWithRetry(buildPromUaGraphqlUrl(origin, operationName), {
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

  const res = await fetchWithRetry("/remote/shopping_cart/remove_item", {
    method: "DELETE",
    credentials: "include",
    headers,
    body: JSON.stringify(payload),
  });
  return res.ok;
}

async function removeCartItemByZeroQty({ productId, cartId, csrfToken }) {
  if (!cartId) return false;
  const changeResp = await postGraphql(
    "CartChangeProductQuantity",
    CART_CHANGE_PRODUCT_QUANTITY_QUERY,
    {
      payload: {
        productId: toGraphqlProductId(productId),
        quantity: PROMUA_CART_REMOVE_QUANTITY,
        source: "COMPANY_SITE",
      },
      cartId,
      source: "COMPANY_SITE",
    },
    csrfToken,
  );
  if (changeResp.status >= 400) return false;
  const parsed = parsePromUaChangeQuantityResponse(changeResp.body, productId);
  return parsed.kind === "set" || (parsed.kind === "recalculated" && parsed.quantity === 0);
}

function cartListFailureDetail(resp) {
  if (!resp) return "cart_list_failed";
  const body = resp.body;
  if (body && typeof body === "object") {
    if (typeof body.error === "string" && body.error.trim()) {
      return `cart_list_failed: ${resp.status} ${body.error.trim()}`;
    }
    if (body.error && typeof body.error === "object" && body.error.message) {
      return `cart_list_failed: ${resp.status} ${String(body.error.message)}`;
    }
    const graphqlDetails = graphqlErrorText(body);
    if (graphqlDetails) {
      return `cart_list_failed: ${resp.status} ${graphqlDetails}`;
    }
    if (typeof body.status === "string" && body.status !== "ok") {
      return `cart_list_failed: ${resp.status} ${body.status}`;
    }
  }
  if (typeof body === "string" && body.trim()) {
    return `cart_list_failed: ${resp.status} non-json`;
  }
  return `cart_list_failed: ${resp.status}`;
}

async function listCartItems(csrfToken) {
  const headers = {
    Accept: "application/json, text/plain, */*",
    "X-Language": "uk",
    "x-language": "uk",
    "X-Requested-With": "XMLHttpRequest",
    "x-web-device": "desktop",
  };
  if (csrfToken) {
    headers["x-csrftoken"] = csrfToken;
    headers["X-CSRFToken"] = csrfToken;
  }

  const res = await fetchWithRetry(PROMUA_CART_LIST_VIEW_PATH, {
    method: "GET",
    credentials: "include",
    headers,
  });
  const text = await res.text();
  let body = text;
  try {
    body = JSON.parse(text);
  } catch {
    /* keep text */
  }
  const resp = { status: res.status, body };

  if (resp.status === 429) {
    return { rateLimited: true, failed: false, items: [] };
  }
  if (resp.status >= 400 || !hasPromUaCartListPayload(resp.body)) {
    return {
      rateLimited: false,
      failed: true,
      items: [],
      error: cartListFailureDetail(resp),
    };
  }
  return {
    rateLimited: false,
    failed: false,
    items: parsePromUaCartList(resp.body).items,
  };
}

async function removeCartEntries(items, csrfToken) {
  for (const item of items) {
    await removeCartItem({
      productId: item.productId,
      cartId: item.cartId,
      cartItemId: item.cartItemId,
      csrfToken,
    });
  }
}

async function removeLeftoverEntriesByZeroQty(items, csrfToken) {
  for (const item of items) {
    await removeCartItemByZeroQty({
      productId: item.productId,
      cartId: item.cartId,
      csrfToken,
    });
  }
}

async function ensureCartEmpty(csrfToken) {
  cartKnownEmpty = false;
  for (let pass = 0; pass < CART_SWEEP_PASSES; pass += 1) {
    const listed = await listCartItems(csrfToken);
    if (listed.rateLimited) {
      return { ok: false, rateLimited: true };
    }
    if (listed.failed) {
      return { ok: false, error: listed.error || "cart_list_failed" };
    }
    if (listed.items.length === 0) {
      cartKnownEmpty = true;
      return { ok: true };
    }

    await removeCartEntries(listed.items, csrfToken);

    const afterDelete = await listCartItems(csrfToken);
    if (afterDelete.rateLimited) {
      return { ok: false, rateLimited: true };
    }
    if (afterDelete.failed) {
      return { ok: false, error: afterDelete.error || "cart_list_failed" };
    }
    if (afterDelete.items.length === 0) {
      cartKnownEmpty = true;
      return { ok: true };
    }

    await removeLeftoverEntriesByZeroQty(afterDelete.items, csrfToken);
  }

  const leftover = await listCartItems(csrfToken);
  if (leftover.rateLimited) {
    return { ok: false, rateLimited: true };
  }
  if (leftover.failed) {
    return { ok: false, error: leftover.error || "cart_list_failed" };
  }
  if (leftover.items.length === 0) {
    cartKnownEmpty = true;
    return { ok: true };
  }
  return { ok: false, error: "cart_not_empty" };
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

function mergeCleanupOutcome(outcome, cleanup) {
  if (cleanup.rateLimited && outcome && !outcome.rateLimited) {
    return { rateLimited: true };
  }
  if (!cleanup.ok && outcome && !outcome.error && !outcome.rateLimited) {
    return { error: cleanup.error || "cart_not_empty" };
  }
  if (!cleanup.ok && !outcome) {
    return { error: cleanup.error || "cart_not_empty" };
  }
  return outcome;
}

function isProductAlreadyInCart(body) {
  return Boolean(
    body &&
      typeof body === "object" &&
      body.data &&
      body.data.cartAddProduct &&
      body.data.cartAddProduct.__typename === "ProductAlreadyInCartError",
  );
}

async function probeCartOnce(productId, csrfToken) {
  let addResp = await addProduct(productId, csrfToken);
  if (addResp.status === 429) {
    return { rateLimited: true };
  }

  if (addResp.status < 400 && isPromUaCartItemsLimitReached(addResp.body)) {
    const swept = await ensureCartEmpty(csrfToken);
    if (swept.rateLimited) return { rateLimited: true };
    if (!swept.ok) return { error: "cart_limit_not_cleared" };
    addResp = await addProduct(productId, csrfToken);
    if (addResp.status === 429) {
      return { rateLimited: true };
    }
  }

  let addResult =
    addResp.status < 400
      ? parsePromUaAddProductResponse(addResp.body, productId)
      : { kind: "error" };

  if (addResp.status < 400 && addResult.kind === "error" && isProductAlreadyInCart(addResp.body)) {
    const swept = await ensureCartEmpty(csrfToken);
    if (swept.rateLimited) return { rateLimited: true };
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

  if (changeResp.status === 429) {
    return { rateLimited: true };
  }
  if (changeResp.status >= 400) {
    return {
      error: httpErrorCode("change_http", changeResp.status, changeResp.body),
    };
  }

  const changeResult = parsePromUaChangeQuantityResponse(changeResp.body, productId);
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

async function probeCart(productId, csrfToken) {
  if (!cartKnownEmpty) {
    const emptied = await ensureCartEmpty(csrfToken);
    if (emptied.rateLimited) return { rateLimited: true };
    if (!emptied.ok) return { error: emptied.error || "cart_not_empty" };
  }

  let outcome;
  try {
    outcome = await probeCartOnce(productId, csrfToken);
  } finally {
    const cleanup = await ensureCartEmpty(csrfToken);
    outcome = mergeCleanupOutcome(outcome, cleanup);
  }

  return outcome;
}

async function readPromProductHtml() {
  await waitForPresenceNode();
  const html = slimPromProductHtml(document);
  const sourceUrl = location.href;
  const captchaRequired = isClientCaptchaDocument(document, sourceUrl);
  const rateLimited = isClientRateLimitedDocument(document);
  if (captchaRequired || rateLimited) {
    return { captchaRequired, rateLimited, html, sourceUrl };
  }
  if (isPromPageNotFound()) {
    return { html, sourceUrl, notFound: true };
  }
  const productId = extractPromUaProductId(sourceUrl);
  if (!productId) {
    return { error: "missing_product_id", html, sourceUrl };
  }
  return {
    html,
    sourceUrl,
    productId,
    oos: isPromUaHtmlOutOfStock(document),
  };
}

async function probePromCart(productId) {
  if (!productId) {
    return { error: "missing_product_id" };
  }
  const captchaRequired = isClientCaptchaDocument(document, location.href);
  const rateLimited = isClientRateLimitedDocument(document);
  if (captchaRequired || rateLimited) {
    return {
      captchaRequired,
      rateLimited,
      html: slimPromProductHtml(document),
      sourceUrl: location.href,
    };
  }
  const csrfToken = await waitForCsrfToken();
  if (isClientCaptchaDocument(document, location.href)) {
    return {
      captchaRequired: true,
      html: slimPromProductHtml(document),
      sourceUrl: location.href,
    };
  }
  if (!csrfToken) {
    return { error: "csrf_missing" };
  }
  const probe = await probeCart(productId, csrfToken);
  if (probe.rateLimited) {
    return { rateLimited: true };
  }
  if (probe.error) {
    return { error: probe.error };
  }
  return { cart: probe.cart };
}

async function scrapePromProduct() {
  const htmlResult = await readPromProductHtml();
  if (htmlResult.captchaRequired || htmlResult.rateLimited || htmlResult.error) {
    return htmlResult;
  }
  if (htmlResult.notFound || htmlResult.oos) {
    return htmlResult;
  }
  const probe = await probePromCart(htmlResult.productId);
  if (probe.captchaRequired || probe.rateLimited) {
    return { ...probe, html: htmlResult.html, sourceUrl: htmlResult.sourceUrl };
  }
  if (probe.error) {
    return { html: htmlResult.html, sourceUrl: htmlResult.sourceUrl, error: probe.error };
  }
  return { html: htmlResult.html, sourceUrl: htmlResult.sourceUrl, cart: probe.cart };
}

function readPageBlock() {
  return {
    captchaRequired: isClientCaptchaDocument(document, location.href),
    rateLimited: isClientRateLimitedDocument(document),
  };
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  const block = readPageBlock();
  if (message && message.type === "GET_PAGE_BLOCK") {
    sendResponse({
      ...block,
      html: slimPromProductHtml(document),
      sourceUrl: location.href,
    });
    return false;
  }
  if (block.captchaRequired || block.rateLimited) {
    sendResponse({
      ...block,
      html: slimPromProductHtml(document),
      sourceUrl: location.href,
    });
    return false;
  }
  if (message && message.type === "GET_LISTING_HTML") {
    sendResponse({
      html: slimPromListingHtml(document),
      pageUrl: location.href,
      hasListingMarkup: hasPromUaListingMarkup(document),
    });
    return false;
  }
  if (message && message.type === "GET_PROM_PRODUCT_HTML") {
    readPromProductHtml()
      .then(sendResponse)
      .catch((err) => {
        sendResponse({
          error: err instanceof Error ? err.message : String(err),
          html: slimPromProductHtml(document),
          sourceUrl: location.href,
        });
      });
    return true;
  }
  if (message && message.type === "PROBE_PROM_CART") {
    probePromCart(message.productId)
      .then(sendResponse)
      .catch((err) => {
        sendResponse({
          error: err instanceof Error ? err.message : String(err),
        });
      });
    return true;
  }
  if (message && message.type === "SCRAPE_PROM_PRODUCT") {
    scrapePromProduct()
      .then(sendResponse)
      .catch((err) => {
        sendResponse({
          error: err instanceof Error ? err.message : String(err),
          html: slimPromProductHtml(document),
          sourceUrl: location.href,
        });
      });
    return true;
  }
  return false;
});
