import { isHttpNotFound } from "./detectClientNotFound.js";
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
 * @type {Map<string, { tabId: number|null, busy: boolean }>}
 */
const konkTabs = new Map(
  KONKS.map((konk) => [
    konk,
    {
      tabId: null,
      busy: false,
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
  mainFrameStatusByTab.delete(tabId);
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

function readTabHttpStatus(tabId) {
  return mainFrameStatusByTab.get(tabId);
}

function resolveCaptureHttpStatus(tabId, scraped) {
  const frameStatus = readTabHttpStatus(tabId);
  if (isHttpNotFound(frameStatus) || (scraped && scraped.notFound)) {
    return isHttpNotFound(frameStatus) ? Number(frameStatus) : 404;
  }
  const numeric = Number(frameStatus);
  return Number.isFinite(numeric) && numeric > 0 ? numeric : 200;
}

function captureLooksNotFound(tabId, scraped) {
  return isHttpNotFound(readTabHttpStatus(tabId)) || Boolean(scraped && scraped.notFound);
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

function blockedResult({ rateLimited = false, captchaRequired = false } = {}) {
  return {
    ok: true,
    rateLimited: Boolean(rateLimited),
    captchaRequired: Boolean(captchaRequired),
  };
}

async function inspectHttpRateLimit(tabId) {
  if (!tabLooksRateLimited(tabId, null)) {
    return null;
  }
  await focusKonkTab(tabId);
  let captchaRequired = false;
  try {
    const payload = await sendTabMessage(tabId, { type: "GET_PAGE_BLOCK" }, 4);
    captchaRequired = tabLooksCaptcha(payload);
  } catch {
    /* page may not answer while challenged */
  }
  return blockedResult({ rateLimited: true, captchaRequired });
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
  const tabId = slot.tabId;
  slot.tabId = null;
  await closeTab(tabId);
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

async function captureProduct(konk, url, reuseTab = false) {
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
      const blocked = await inspectHttpRateLimit(slot.tabId);
      if (blocked) {
        return blocked;
      }

      if (konk === "air") {
        const scraped = await sendTabMessage(slot.tabId, {
          type: "GET_PRODUCT_HTML",
        });
        if (tabLooksCaptcha(scraped) || tabLooksRateLimited(slot.tabId, scraped)) {
          await focusKonkTab(slot.tabId);
          return blockedResult({
            captchaRequired: tabLooksCaptcha(scraped),
            rateLimited: tabLooksRateLimited(slot.tabId, scraped),
          });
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
            httpStatus: resolveCaptureHttpStatus(slot.tabId, scraped),
          },
        };
      }

      const scraped = await sendTabMessage(
        slot.tabId,
        { type: "SCRAPE_PROM_PRODUCT" },
        12,
      );
      if (tabLooksCaptcha(scraped) || tabLooksRateLimited(slot.tabId, scraped)) {
        await focusKonkTab(slot.tabId);
        return blockedResult({
          captchaRequired: tabLooksCaptcha(scraped),
          rateLimited: tabLooksRateLimited(slot.tabId, scraped),
        });
      }
      if (scraped.error && !captureLooksNotFound(slot.tabId, scraped)) {
        return captureProbeError(scraped.error);
      }
      if (!scraped.html || typeof scraped.html !== "string") {
        return captureError("EMPTY_HTML", "Порожній HTML картки");
      }
      const notFound = captureLooksNotFound(slot.tabId, scraped);
      return {
        ok: true,
        data: {
          html: scraped.html,
          sourceUrl: scraped.sourceUrl || url,
          httpStatus: resolveCaptureHttpStatus(slot.tabId, scraped),
          ...(notFound
            ? {}
            : {
                cart: scraped.cart || undefined,
                oos: Boolean(scraped.oos),
              }),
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
      const blocked = await inspectHttpRateLimit(slot.tabId);
      if (blocked) {
        return blocked;
      }
      if (konk === "air") {
        const listing = await sendTabMessage(slot.tabId, { type: "GET_LISTING" });
        if (tabLooksCaptcha(listing) || tabLooksRateLimited(slot.tabId, listing)) {
          await focusKonkTab(slot.tabId);
          return blockedResult({
            captchaRequired: tabLooksCaptcha(listing),
            rateLimited: tabLooksRateLimited(slot.tabId, listing),
          });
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
      if (tabLooksCaptcha(listing) || tabLooksRateLimited(slot.tabId, listing)) {
        await focusKonkTab(slot.tabId);
        return blockedResult({
          captchaRequired: tabLooksCaptcha(listing),
          rateLimited: tabLooksRateLimited(slot.tabId, listing),
        });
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
        tabOpen: slot?.tabId != null,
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
