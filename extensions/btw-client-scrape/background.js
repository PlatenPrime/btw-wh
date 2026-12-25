import { isHttpRateLimited } from "./detectClientRateLimit.js";
import { isAirListingPayload } from "./parseAirListing.js";

const MESSAGE = {
  PING: "BTW_CLIENT_SCRAPE_PING",
  PONG: "BTW_CLIENT_SCRAPE_PONG",
  GET_STATUS: "BTW_CLIENT_SCRAPE_GET_STATUS",
  STATUS: "BTW_CLIENT_SCRAPE_STATUS",
  CAPTURE_PRODUCT: "BTW_CLIENT_SCRAPE_CAPTURE_PRODUCT",
  CAPTURE_LISTING: "BTW_CLIENT_SCRAPE_CAPTURE_LISTING",
  CAPTURE_RESULT: "BTW_CLIENT_SCRAPE_CAPTURE_RESULT",
  CLOSE_KONK: "BTW_CLIENT_SCRAPE_CLOSE_KONK",
  CLOSE_KONK_RESULT: "BTW_CLIENT_SCRAPE_CLOSE_KONK_RESULT",
};

const KONKS = ["air", "balun", "dojdevik"];
const LOAD_TIMEOUT_MS = 45_000;
const SETTLE_DELAY_MS = 800;

const KONK_ORIGINS = {
  air: "https://airballoons.com.ua/",
  balun: "https://balun.com.ua/",
  dojdevik: "https://dojdevik.com.ua/",
};

const PROM_CART_URLS = {
  balun: "https://balun.com.ua/ua/",
  dojdevik: "https://dojdevik.com.ua/ua/",
};

const CART_TAB_STABLE_MS = 250;

const mainFrameStatusByTab = new Map();

chrome.webRequest.onCompleted.addListener(
  (details) => {
    if (details.tabId >= 0 && details.type === "main_frame") {
      mainFrameStatusByTab.set(details.tabId, details.statusCode);
    }
  },
  {
    urls: [
      "https://airballoons.com.ua/*",
      "https://balun.com.ua/*",
      "https://dojdevik.com.ua/*",
    ],
  },
);

/**
 * @type {Map<string, {
 *   tabId: number|null,
 *   cartTabId: number|null,
 *   busy: boolean,
 *   prefetchUrl: string|null,
 *   prefetchPromise: Promise<number>|null,
 * }>}
 */
const konkTabs = new Map(
  KONKS.map((konk) => [
    konk,
    {
      tabId: null,
      cartTabId: null,
      busy: false,
      prefetchUrl: null,
      prefetchPromise: null,
    },
  ]),
);

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isKonkName(value) {
  return KONKS.includes(value);
}

function isPromKonk(konk) {
  return konk === "balun" || konk === "dojdevik";
}

function settleDelayForKonk(konk) {
  return isPromKonk(konk) ? 0 : SETTLE_DELAY_MS;
}

function urlMatchesKonk(url, konk) {
  const origin = KONK_ORIGINS[konk];
  return typeof url === "string" && origin && url.startsWith(origin);
}

function sameOrigin(left, right) {
  try {
    return new URL(left).origin === new URL(right).origin;
  } catch {
    return false;
  }
}

function normalizeTabUrl(url) {
  try {
    const parsed = new URL(url);
    parsed.hash = "";
    const path = parsed.pathname.replace(/\/$/, "") || "/";
    return `${parsed.origin}${path}${parsed.search}`;
  } catch {
    return String(url || "");
  }
}

function canReuseCaptchaTab(currentUrl, requestedUrl) {
  if (!sameOrigin(currentUrl, requestedUrl)) return false;
  if (/\/_ips\//i.test(currentUrl)) return true;
  return normalizeTabUrl(currentUrl) === normalizeTabUrl(requestedUrl);
}

function waitTabComplete(tabId) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const timeout = setTimeout(() => {
      if (settled) return;
      settled = true;
      chrome.tabs.onUpdated.removeListener(listener);
      reject(new Error("LOAD_TIMEOUT"));
    }, LOAD_TIMEOUT_MS);

    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      chrome.tabs.onUpdated.removeListener(listener);
      resolve();
    };

    const listener = (id, info) => {
      if (id === tabId && info.status === "complete") {
        finish();
      }
    };
    chrome.tabs.onUpdated.addListener(listener);
    chrome.tabs.get(tabId, (tab) => {
      if (!chrome.runtime.lastError && tab && tab.status === "complete") {
        finish();
      }
    });
  });
}

async function waitTabStable(tabId) {
  const started = Date.now();
  while (Date.now() - started < LOAD_TIMEOUT_MS) {
    await waitTabComplete(tabId);
    const before = await chrome.tabs.get(tabId);
    const urlBefore = String(before.url || "");
    await delay(CART_TAB_STABLE_MS);
    const after = await chrome.tabs.get(tabId);
    if (
      after.status === "complete" &&
      String(after.url || "") === urlBefore
    ) {
      return;
    }
  }
  throw new Error("LOAD_TIMEOUT");
}

function isIpsUrl(url) {
  return /\/_ips\//i.test(String(url || ""));
}

function canKeepPromCartTab(currentUrl, konk, reuseTab) {
  if (!urlMatchesKonk(currentUrl, konk)) return false;
  if (isIpsUrl(currentUrl)) return Boolean(reuseTab);
  return true;
}

async function openOrNavigate(tabId, url, reuseTab = false, settleMs = SETTLE_DELAY_MS) {
  const settle = async (id) => {
    if (settleMs > 0) {
      await delay(settleMs);
    }
    return id;
  };

  if (tabId == null) {
    const tab = await chrome.tabs.create({ url, active: false });
    await waitTabComplete(tab.id);
    return settle(tab.id);
  }
  try {
    await chrome.tabs.get(tabId);
  } catch {
    const tab = await chrome.tabs.create({ url, active: false });
    await waitTabComplete(tab.id);
    return settle(tab.id);
  }

  const tab = await chrome.tabs.get(tabId);
  const currentUrl = String(tab.url || "");
  const alreadyOnTarget = normalizeTabUrl(currentUrl) === normalizeTabUrl(url);
  if (alreadyOnTarget || (reuseTab && canReuseCaptchaTab(currentUrl, url))) {
    if (tab.status !== "complete") {
      await waitTabComplete(tabId);
    }
    return settle(tabId);
  }

  const done = waitTabComplete(tabId);
  await chrome.tabs.update(tabId, { url });
  await done;
  return settle(tabId);
}

function tabLooksRateLimited(tabId, payload) {
  if (payload && payload.rateLimited) {
    return true;
  }
  return isHttpRateLimited(mainFrameStatusByTab.get(tabId));
}

function tabLooksCaptcha(payload) {
  return Boolean(payload && payload.captchaRequired);
}

async function focusKonkTab(tabId) {
  if (tabId == null) return;
  try {
    const tab = await chrome.tabs.get(tabId);
    await chrome.tabs.update(tabId, { active: true });
    if (tab.windowId != null) {
      await chrome.windows.update(tab.windowId, { focused: true });
    }
  } catch {
    /* tab closed */
  }
}

async function captchaResult(tabId) {
  await focusKonkTab(tabId);
  return { ok: true, captchaRequired: true };
}

function isMissingReceiverError(message) {
  return /Receiving end does not exist|Could not establish connection/i.test(
    message,
  );
}

function contentEntryForUrl(url) {
  if (url.startsWith("https://airballoons.com.ua/")) {
    return "contentAir.entry.js";
  }
  if (
    url.startsWith("https://balun.com.ua/") ||
    url.startsWith("https://dojdevik.com.ua/")
  ) {
    return "contentProm.entry.js";
  }
  return null;
}

async function injectTabContent(tabId) {
  const tab = await chrome.tabs.get(tabId);
  const file = contentEntryForUrl(String(tab.url || ""));
  if (!file) {
    return false;
  }
  await chrome.scripting.executeScript({
    target: { tabId },
    files: [file],
  });
  await delay(80);
  return true;
}

async function sendTabMessage(tabId, message, attempts = 8) {
  let lastError = "no response";
  let injected = false;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await chrome.tabs.sendMessage(tabId, message);
      if (response) {
        return response;
      }
      lastError = "empty response";
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
      if (!injected && isMissingReceiverError(lastError)) {
        try {
          injected = await injectTabContent(tabId);
        } catch (injectErr) {
          lastError =
            injectErr instanceof Error ? injectErr.message : String(injectErr);
        }
      }
    }
    await delay(400);
  }
  throw new Error(`Tab message failed: ${lastError}`);
}

function captureError(code, message) {
  return { ok: false, error: { code, message } };
}

async function closeTab(tabId) {
  if (tabId == null) return;
  try {
    await chrome.tabs.remove(tabId);
  } catch {
    /* closed */
  }
}

async function closeKonkTab(konk) {
  const slot = konkTabs.get(konk);
  if (!slot) return;
  const htmlTabId = slot.tabId;
  const cartTabId = slot.cartTabId;
  const prefetch = slot.prefetchPromise;
  slot.tabId = null;
  slot.cartTabId = null;
  slot.prefetchUrl = null;
  slot.prefetchPromise = null;
  await closeTab(htmlTabId);
  await closeTab(cartTabId);
  if (prefetch) {
    try {
      await prefetch;
    } catch {
      /* tab closed */
    }
  }
}

async function withKonkLock(konk, run) {
  const slot = konkTabs.get(konk);
  if (!slot) {
    return captureError("UNKNOWN_KONK", "Невідомий konk");
  }
  if (slot.busy) {
    return captureError("BUSY", `${konk} already capturing`);
  }
  slot.busy = true;
  try {
    return await run(slot);
  } finally {
    slot.busy = false;
  }
}

function startPromPrefetch(slot, konk, currentUrl, prefetchUrl) {
  if (
    !prefetchUrl ||
    !urlMatchesKonk(prefetchUrl, konk) ||
    normalizeTabUrl(prefetchUrl) === normalizeTabUrl(currentUrl)
  ) {
    return;
  }
  slot.prefetchUrl = prefetchUrl;
  const promise = openOrNavigate(
    slot.tabId,
    prefetchUrl,
    false,
    settleDelayForKonk(konk),
  ).then((tabId) => {
    slot.tabId = tabId;
    return tabId;
  });
  promise.catch(() => {
    /* next capture handles the failed prefetch */
  });
  slot.prefetchPromise = promise;
}

async function ensurePromHtmlTab(slot, konk, url, reuseTab) {
  if (
    slot.prefetchPromise &&
    slot.prefetchUrl &&
    normalizeTabUrl(slot.prefetchUrl) === normalizeTabUrl(url)
  ) {
    try {
      slot.tabId = await slot.prefetchPromise;
      slot.prefetchPromise = null;
      slot.prefetchUrl = null;
      return slot.tabId;
    } catch {
      slot.prefetchPromise = null;
      slot.prefetchUrl = null;
    }
  } else if (slot.prefetchPromise) {
    try {
      await slot.prefetchPromise;
    } catch {
      /* stale prefetch */
    }
    slot.prefetchPromise = null;
    slot.prefetchUrl = null;
  }
  slot.tabId = await openOrNavigate(
    slot.tabId,
    url,
    reuseTab,
    settleDelayForKonk(konk),
  );
  return slot.tabId;
}

async function ensurePromCartTab(slot, konk, reuseTab) {
  const cartUrl = PROM_CART_URLS[konk];
  if (slot.cartTabId != null) {
    try {
      const tab = await chrome.tabs.get(slot.cartTabId);
      if (canKeepPromCartTab(String(tab.url || ""), konk, reuseTab)) {
        if (tab.status !== "complete") {
          await waitTabComplete(slot.cartTabId);
        }
        await waitTabStable(slot.cartTabId);
        return slot.cartTabId;
      }
    } catch {
      slot.cartTabId = null;
    }
  }

  slot.cartTabId = await openOrNavigate(slot.cartTabId, cartUrl, reuseTab, 0);
  await waitTabStable(slot.cartTabId);
  return slot.cartTabId;
}

function captureProbeError(error) {
  const message = String(error || "CAPTURE_FAILED");
  if (message === "Failed to fetch") {
    return captureError("FETCH_FAILED", message);
  }
  if (message === "csrf_missing") {
    return captureError("csrf_missing", message);
  }
  if (message.startsWith("cart_list_failed")) {
    return captureError("cart_list_failed", message);
  }
  return captureError(message, message);
}

async function captureProduct(konk, url, reuseTab = false, prefetchUrl) {
  if (!isKonkName(konk) || !urlMatchesKonk(url, konk)) {
    return captureError("BAD_URL", "URL не належить цьому конкуренту");
  }
  return withKonkLock(konk, async (slot) => {
    try {
      if (konk === "air") {
        slot.tabId = await openOrNavigate(slot.tabId, url, reuseTab, settleDelayForKonk(konk));
        if (tabLooksRateLimited(slot.tabId, null)) {
          return { ok: true, rateLimited: true };
        }
        const scraped = await sendTabMessage(slot.tabId, { type: "GET_PRODUCT_HTML" });
        if (tabLooksCaptcha(scraped)) {
          return captchaResult(slot.tabId);
        }
        if (tabLooksRateLimited(slot.tabId, scraped)) {
          return { ok: true, rateLimited: true };
        }
        if (scraped.error) {
          return captureError(scraped.error, scraped.error);
        }
        if (!scraped.html || typeof scraped.html !== "string") {
          return captureError("EMPTY_HTML", "Порожній HTML картки");
        }
        return {
          ok: true,
          data: {
            html: scraped.html,
            sourceUrl: scraped.sourceUrl || url,
          },
        };
      }

      await ensurePromHtmlTab(slot, konk, url, reuseTab);
      if (tabLooksRateLimited(slot.tabId, null)) {
        return { ok: true, rateLimited: true };
      }
      const htmlResult = await sendTabMessage(
        slot.tabId,
        { type: "GET_PROM_PRODUCT_HTML" },
        12,
      );
      if (tabLooksCaptcha(htmlResult)) {
        return captchaResult(slot.tabId);
      }
      if (tabLooksRateLimited(slot.tabId, htmlResult)) {
        return { ok: true, rateLimited: true };
      }
      if (htmlResult.error) {
        return captureError(htmlResult.error, htmlResult.error);
      }
      if (!htmlResult.html || typeof htmlResult.html !== "string") {
        return captureError("EMPTY_HTML", "Порожній HTML картки");
      }

      startPromPrefetch(slot, konk, url, prefetchUrl);

      if (htmlResult.oos) {
        return {
          ok: true,
          data: {
            html: htmlResult.html,
            sourceUrl: htmlResult.sourceUrl || url,
            oos: true,
          },
        };
      }

      const productId = htmlResult.productId;
      if (!productId) {
        return captureError("missing_product_id", "missing_product_id");
      }

      await ensurePromCartTab(slot, konk, reuseTab);
      if (tabLooksRateLimited(slot.cartTabId, null)) {
        return { ok: true, rateLimited: true };
      }
      const probe = await sendTabMessage(
        slot.cartTabId,
        { type: "PROBE_PROM_CART", productId },
        12,
      );
      if (tabLooksCaptcha(probe)) {
        return captchaResult(slot.cartTabId);
      }
      if (tabLooksRateLimited(slot.cartTabId, probe)) {
        return { ok: true, rateLimited: true };
      }
      if (probe.error) {
        return captureProbeError(probe.error);
      }
      return {
        ok: true,
        data: {
          html: htmlResult.html,
          sourceUrl: htmlResult.sourceUrl || url,
          cart: probe.cart || undefined,
          oos: false,
        },
      };
    } catch (err) {
      return captureError(
        "CAPTURE_FAILED",
        err instanceof Error ? err.message : String(err),
      );
    }
  });
}

async function captureListing(konk, url, reuseTab = false) {
  if (!isKonkName(konk) || !urlMatchesKonk(url, konk)) {
    return captureError("BAD_URL", "URL не належить цьому конкуренту");
  }
  return withKonkLock(konk, async (slot) => {
    try {
      slot.tabId = await openOrNavigate(
        slot.tabId,
        url,
        reuseTab,
        settleDelayForKonk(konk),
      );
      if (tabLooksRateLimited(slot.tabId, null)) {
        return { ok: true, rateLimited: true };
      }
      if (konk === "air") {
        const listing = await sendTabMessage(slot.tabId, { type: "GET_LISTING" });
        if (tabLooksCaptcha(listing)) {
          return captchaResult(slot.tabId);
        }
        if (tabLooksRateLimited(slot.tabId, listing)) {
          return { ok: true, rateLimited: true };
        }
        if (!isAirListingPayload(listing)) {
          return captureError("EMPTY_LISTING", "Порожній Air listing");
        }
        return {
          ok: true,
          data: {
            pageUrl: url,
            products: listing.products,
            nextPageUrl: listing.nextPageUrl,
            hasListingMarkup: listing.hasListingMarkup,
          },
        };
      }
      const listing = await sendTabMessage(slot.tabId, {
        type: "GET_LISTING_HTML",
      });
      if (tabLooksCaptcha(listing)) {
        return captchaResult(slot.tabId);
      }
      if (tabLooksRateLimited(slot.tabId, listing)) {
        return { ok: true, rateLimited: true };
      }
      if (!listing || typeof listing.html !== "string") {
        return captureError("EMPTY_LISTING", "Порожній HTML лістингу");
      }
      return {
        ok: true,
        data: {
          html: listing.html,
          pageUrl: listing.pageUrl || url,
          hasListingMarkup: Boolean(listing.hasListingMarkup),
        },
      };
    } catch (err) {
      return captureError(
        "CAPTURE_FAILED",
        err instanceof Error ? err.message : String(err),
      );
    }
  });
}

function snapshotStatus() {
  return {
    tabs: KONKS.map((konk) => {
      const slot = konkTabs.get(konk);
      return {
        konk,
        tabOpen: slot?.tabId != null || slot?.cartTabId != null,
        htmlTabOpen: slot?.tabId != null,
        cartTabOpen: slot?.cartTabId != null,
        busy: Boolean(slot?.busy),
      };
    }),
  };
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || typeof message.type !== "string") {
    return undefined;
  }

  const type = message.type;

  if (type === MESSAGE.PING) {
    sendResponse({
      type: MESSAGE.PONG,
      requestId: message.requestId,
      ok: true,
    });
    return undefined;
  }

  if (type === MESSAGE.GET_STATUS) {
    sendResponse({
      type: MESSAGE.STATUS,
      requestId: message.requestId,
      ok: true,
      data: snapshotStatus(),
    });
    return undefined;
  }

  if (type === MESSAGE.CAPTURE_PRODUCT) {
    void captureProduct(
      message.konk,
      message.url,
      Boolean(message.reuseTab),
      typeof message.prefetchUrl === "string" ? message.prefetchUrl : undefined,
    ).then((result) => {
      sendResponse({
        type: MESSAGE.CAPTURE_RESULT,
        requestId: message.requestId,
        ...result,
      });
    });
    return true;
  }

  if (type === MESSAGE.CAPTURE_LISTING) {
    void captureListing(message.konk, message.url, Boolean(message.reuseTab)).then((result) => {
      sendResponse({
        type: MESSAGE.CAPTURE_RESULT,
        requestId: message.requestId,
        ...result,
      });
    });
    return true;
  }

  if (type === MESSAGE.CLOSE_KONK) {
    const konk = message.konk;
    void (async () => {
      if (isKonkName(konk)) {
        await closeKonkTab(konk);
      } else if (konk === "all" || !konk) {
        for (const name of KONKS) {
          await closeKonkTab(name);
        }
      }
      sendResponse({
        type: MESSAGE.CLOSE_KONK_RESULT,
        requestId: message.requestId,
        ok: true,
      });
    })();
    return true;
  }

  return undefined;
});
