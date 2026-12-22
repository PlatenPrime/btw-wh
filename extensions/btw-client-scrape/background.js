import { isHttpRateLimited } from "./detectClientRateLimit.js";
import { isAirListingPayload } from "./parseAirListing.js";

const MESSAGE = {
  PING: "BTW_CLIENT_SCRAPE_PING",
  PONG: "BTW_CLIENT_SCRAPE_PONG",
  GET_STATUS: "BTW_CLIENT_SCRAPE_GET_STATUS",
  STATUS: "BTW_CLIENT_SCRAPE_STATUS",
  START_COMPENSATION: "BTW_CLIENT_SCRAPE_START_COMPENSATION",
  START_FILL: "BTW_CLIENT_SCRAPE_START_FILL",
  START_RESULT: "BTW_CLIENT_SCRAPE_START_RESULT",
  STOP: "BTW_CLIENT_SCRAPE_STOP",
  STOP_RESULT: "BTW_CLIENT_SCRAPE_STOP_RESULT",
  PROGRESS: "BTW_CLIENT_SCRAPE_PROGRESS",
  LOG: "BTW_CLIENT_SCRAPE_LOG",
  DONE: "BTW_CLIENT_SCRAPE_DONE",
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

const KONKS = ["air", "balun", "dojdevik"];
const STORAGE_KEYS = {
  apiBase: "apiBase",
  jwt: "jwt",
  skuMinMs: "skuMinMs",
  skuMaxMs: "skuMaxMs",
  pageMinMs: "pageMinMs",
  pageMaxMs: "pageMaxMs",
  groupMinMs: "groupMinMs",
  groupMaxMs: "groupMaxMs",
};

const DEFAULTS = {
  skuMinMs: 2000,
  skuMaxMs: 5000,
  pageMinMs: 2000,
  pageMaxMs: 4000,
  groupMinMs: 10000,
  groupMaxMs: 20000,
};

const RATE_LIMIT_PAUSE_MIN_MS = 15 * 60 * 1000;
const RATE_LIMIT_PAUSE_MAX_MS = 30 * 60 * 1000;

/** @type {Map<string, WorkerState>} */
const workers = new Map();

/**
 * @typedef {object} WorkerState
 * @property {string} konk
 * @property {"compensate"|"fill"} mode
 * @property {boolean} running
 * @property {boolean} stopRequested
 * @property {number|null} tabId
 * @property {number} total
 * @property {number} index
 * @property {number} saved
 * @property {number} skipped
 * @property {number} error
 * @property {string} currentTitle
 * @property {string} currentId
 * @property {number|null} pauseUntil
 * @property {number} pageIndex
 */

function jitter(minMs, maxMs) {
  const lo = Number(minMs);
  const hi = Number(maxMs);
  if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi <= lo) {
    return Math.max(0, lo || 0);
  }
  return lo + Math.floor(Math.random() * (hi - lo + 1));
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeApiBase(raw) {
  return String(raw || "")
    .trim()
    .replace(/\/+$/, "");
}

function apiUrl(apiBase, path) {
  return `${normalizeApiBase(apiBase)}${path}`;
}

async function getSettings() {
  return chrome.storage.local.get({
    [STORAGE_KEYS.apiBase]: "",
    [STORAGE_KEYS.jwt]: "",
    [STORAGE_KEYS.skuMinMs]: DEFAULTS.skuMinMs,
    [STORAGE_KEYS.skuMaxMs]: DEFAULTS.skuMaxMs,
    [STORAGE_KEYS.pageMinMs]: DEFAULTS.pageMinMs,
    [STORAGE_KEYS.pageMaxMs]: DEFAULTS.pageMaxMs,
    [STORAGE_KEYS.groupMinMs]: DEFAULTS.groupMinMs,
    [STORAGE_KEYS.groupMaxMs]: DEFAULTS.groupMaxMs,
  });
}

async function applyCredentials(apiBase, jwt) {
  const patch = {};
  if (apiBase) {
    patch[STORAGE_KEYS.apiBase] = normalizeApiBase(apiBase);
  }
  if (jwt) {
    patch[STORAGE_KEYS.jwt] = String(jwt).trim();
  }
  if (Object.keys(patch).length > 0) {
    await chrome.storage.local.set(patch);
  }
}

function publicWorker(worker) {
  return {
    konk: worker.konk,
    mode: worker.mode,
    running: worker.running,
    total: worker.total,
    index: worker.index,
    saved: worker.saved,
    skipped: worker.skipped,
    error: worker.error,
    currentTitle: worker.currentTitle,
    currentId: worker.currentId,
    pauseUntil: worker.pauseUntil,
    pageIndex: worker.pageIndex,
  };
}

function snapshotStatus() {
  const list = KONKS.map((konk) => {
    const worker = workers.get(konk);
    return worker ? publicWorker(worker) : null;
  }).filter(Boolean);
  return {
    workers: list,
    anyRunning: list.some((worker) => worker.running),
  };
}

const SPA_TAB_URLS = [
  "http://localhost/*",
  "http://127.0.0.1/*",
  "https://btw-wh.vercel.app/*",
];

function broadcast(message) {
  chrome.runtime.sendMessage(message).catch(() => {});
  chrome.tabs.query({ url: SPA_TAB_URLS }, (tabs) => {
    for (const tab of tabs) {
      if (tab.id == null) continue;
      chrome.tabs.sendMessage(tab.id, message).catch(() => {});
    }
  });
}

function emitProgress(worker) {
  broadcast({ type: MESSAGE.PROGRESS, payload: publicWorker(worker) });
  broadcast({ type: "PROGRESS", payload: publicWorker(worker) });
}

function log(payload) {
  const entry = {
    level: payload.level || "info",
    message: payload.message || "",
    konk: payload.konk || null,
    mode: payload.mode || null,
    code: payload.code || null,
  };
  broadcast({ type: MESSAGE.LOG, payload: entry });
  broadcast({ type: "LOG", payload: entry });
}

function workerLog(worker, level, message, code) {
  log({
    level,
    message,
    konk: worker.konk,
    mode: worker.mode,
    code: code || null,
  });
}

async function apiFetch(apiBase, jwt, path, options) {
  const res = await fetch(apiUrl(apiBase, path), {
    ...options,
    headers: {
      Authorization: `Bearer ${jwt}`,
      "Content-Type": "application/json",
      ...(options && options.headers),
    },
  });
  const body = await res.json().catch(() => ({}));
  return { res, body };
}

function waitTabComplete(tabId) {
  return new Promise((resolve) => {
    const listener = (id, info) => {
      if (id === tabId && info.status === "complete") {
        chrome.tabs.onUpdated.removeListener(listener);
        resolve();
      }
    };
    chrome.tabs.onUpdated.addListener(listener);
  });
}

async function openOrNavigate(tabId, url) {
  if (tabId == null) {
    const tab = await chrome.tabs.create({ url, active: false });
    if (tab.status !== "complete") {
      await waitTabComplete(tab.id);
    }
    await delay(800);
    return tab.id;
  }
  const done = waitTabComplete(tabId);
  await chrome.tabs.update(tabId, { url });
  await done;
  await delay(800);
  return tabId;
}

function tabLooksRateLimited(tabId, payload) {
  if (payload && payload.rateLimited) {
    return true;
  }
  return isHttpRateLimited(mainFrameStatusByTab.get(tabId));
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

async function pauseOnRateLimit(worker) {
  const waitMs = jitter(RATE_LIMIT_PAUSE_MIN_MS, RATE_LIMIT_PAUSE_MAX_MS);
  worker.pauseUntil = Date.now() + waitMs;
  emitProgress(worker);
  workerLog(
    worker,
    "warn",
    `429, пауза ${Math.round(waitMs / 60000)} мин, потом тот же SKU`,
  );
  const started = Date.now();
  while (!worker.stopRequested && Date.now() - started < waitMs) {
    await delay(1000);
  }
  worker.pauseUntil = null;
  emitProgress(worker);
}

function selectedKonks(konkName) {
  const raw = String(konkName || "all")
    .trim()
    .toLowerCase();
  if (raw === "all") {
    return [...KONKS];
  }
  return KONKS.includes(raw) ? [raw] : [];
}

async function scrapeSku(tabId, konkName) {
  if (konkName === "air") {
    return sendTabMessage(tabId, { type: "GET_PRODUCT_HTML" });
  }
  return sendTabMessage(tabId, { type: "SCRAPE_PROM_PRODUCT" }, 12);
}

function createWorker(konk, mode) {
  return {
    konk,
    mode,
    running: true,
    stopRequested: false,
    tabId: null,
    total: 0,
    index: 0,
    saved: 0,
    skipped: 0,
    error: 0,
    currentTitle: "",
    currentId: "",
    pauseUntil: null,
    pageIndex: 0,
  };
}

async function closeWorkerTab(worker) {
  if (worker.tabId == null) return;
  try {
    await chrome.tabs.remove(worker.tabId);
  } catch {
    /* closed */
  }
  worker.tabId = null;
}

async function finishWorker(worker, stopped) {
  await closeWorkerTab(worker);
  worker.running = false;
  worker.pauseUntil = null;
  worker.currentTitle = "";
  worker.currentId = "";
  emitProgress(worker);
  const payload = {
    konk: worker.konk,
    mode: worker.mode,
    stopped,
    saved: worker.saved,
    skipped: worker.skipped,
    error: worker.error,
  };
  broadcast({ type: MESSAGE.DONE, payload });
  broadcast({ type: "DONE", payload });
  workerLog(
    worker,
    "info",
    stopped
      ? "Остановлено"
      : worker.mode === "fill"
        ? "Fill готов"
        : "Компенсация готова",
  );
}

async function runCompensationWorker(worker) {
  const settings = await getSettings();
  const apiBase = normalizeApiBase(settings[STORAGE_KEYS.apiBase]);
  const jwt = String(settings[STORAGE_KEYS.jwt] || "").trim();
  const konk = worker.konk;

  workerLog(worker, "info", `Компенсация: ${konk}`);

  try {
    const { res, body } = await apiFetch(
      apiBase,
      jwt,
      `/api/sku-slices/client/${konk}/pending`,
      { method: "GET" },
    );
    if (!res.ok) {
      workerLog(
        worker,
        "error",
        `${konk} pending ${res.status}: ${body.message || JSON.stringify(body)}`,
      );
      worker.error += 1;
      return;
    }

    const items = Array.isArray(body.data && body.data.items)
      ? body.data.items
      : [];
    worker.total = items.length;
    emitProgress(worker);
    workerLog(worker, "info", `${konk}: pending ${items.length}`);

    for (let i = 0; i < items.length; i += 1) {
      if (worker.stopRequested) break;
      const item = items[i];
      worker.index = i + 1;
      worker.currentTitle = item.title || item.productId || "";
      worker.currentId = item.skuId || "";
      emitProgress(worker);
      workerLog(
        worker,
        "info",
        `${konk} [${i + 1}/${items.length}] ${item.title || item.productId}`,
      );

      let saved = false;
      while (!saved && !worker.stopRequested) {
        try {
          worker.tabId = await openOrNavigate(worker.tabId, item.url);
          if (tabLooksRateLimited(worker.tabId, null)) {
            await pauseOnRateLimit(worker);
            continue;
          }
          const scraped = await scrapeSku(worker.tabId, konk);
          if (tabLooksRateLimited(worker.tabId, scraped)) {
            await pauseOnRateLimit(worker);
            continue;
          }
          if (scraped.error) {
            worker.error += 1;
            workerLog(
              worker,
              "error",
              `${konk} ${item.productId}: ${scraped.error}`,
              scraped.error,
            );
            emitProgress(worker);
            break;
          }

          const putBody = {
            sourceUrl: item.url,
            html: scraped.html,
          };
          if (scraped.cart) {
            putBody.cart = scraped.cart;
          }
          const put = await apiFetch(
            apiBase,
            jwt,
            `/api/sku-slices/client/${konk}/sku/${item.skuId}`,
            { method: "PUT", body: JSON.stringify(putBody) },
          );
          if (put.res.status === 401 || put.res.status === 403) {
            workerLog(worker, "error", `auth ${put.res.status}`);
            worker.stopRequested = true;
            break;
          }
          if (put.res.status === 429) {
            await pauseOnRateLimit(worker);
            continue;
          }
          if (!put.res.ok) {
            worker.error += 1;
            const code = put.body.code || "";
            workerLog(
              worker,
              "error",
              `${konk} PUT ${put.res.status} ${code} ${put.body.message || ""}`,
              code,
            );
            emitProgress(worker);
            break;
          }
          const data = put.body.data || {};
          if (data.status === "skipped") {
            worker.skipped += 1;
          } else {
            worker.saved += 1;
          }
          workerLog(
            worker,
            "ok",
            `${konk} ${data.status} stock=${data.stock} price=${data.price}`,
          );
          emitProgress(worker);
          saved = true;
        } catch (err) {
          worker.error += 1;
          workerLog(
            worker,
            "error",
            `${konk} ${item.productId}: ${err instanceof Error ? err.message : String(err)}`,
          );
          emitProgress(worker);
          break;
        }
      }

      if (!worker.stopRequested && i < items.length - 1) {
        await delay(
          jitter(
            settings[STORAGE_KEYS.skuMinMs],
            settings[STORAGE_KEYS.skuMaxMs],
          ),
        );
      }
    }
  } catch (err) {
    worker.error += 1;
    workerLog(
      worker,
      "error",
      err instanceof Error ? err.message : String(err),
    );
  } finally {
    await finishWorker(worker, worker.stopRequested);
  }
}

async function fillAirPage(apiBase, jwt, konk, group, pageUrl, listing) {
  return apiFetch(
    apiBase,
    jwt,
    `/api/skugrs/client/${konk}/id/${group.skugrId}/fill-page`,
    {
      method: "POST",
      body: JSON.stringify({
        sourceUrl: group.url,
        pageUrl,
        products: listing.products,
        nextPageUrl: listing.nextPageUrl,
        hasListingMarkup: listing.hasListingMarkup,
      }),
    },
  );
}

async function fillPromPage(apiBase, jwt, konk, group, pageUrl, listing) {
  return apiFetch(
    apiBase,
    jwt,
    `/api/skugrs/client/${konk}/id/${group.skugrId}/fill-page`,
    {
      method: "POST",
      body: JSON.stringify({
        sourceUrl: group.url,
        pageUrl,
        html: listing.html,
      }),
    },
  );
}

async function runFillWorker(worker) {
  const settings = await getSettings();
  const apiBase = normalizeApiBase(settings[STORAGE_KEYS.apiBase]);
  const jwt = String(settings[STORAGE_KEYS.jwt] || "").trim();
  const konk = worker.konk;

  workerLog(worker, "info", `Fill: ${konk}`);

  try {
    const { res, body } = await apiFetch(
      apiBase,
      jwt,
      `/api/skugrs/client/${konk}/pending`,
      { method: "GET" },
    );
    if (!res.ok) {
      workerLog(
        worker,
        "error",
        `${konk} groups ${res.status}: ${body.message || ""}`,
      );
      worker.error += 1;
      return;
    }

    const items = Array.isArray(body.data && body.data.items)
      ? body.data.items
      : [];
    worker.total = items.length;
    emitProgress(worker);
    workerLog(worker, "info", `${konk}: групп ${items.length}`);

    for (let i = 0; i < items.length; i += 1) {
      if (worker.stopRequested) break;
      const group = items[i];
      worker.index = i + 1;
      worker.currentTitle = group.title || "";
      worker.currentId = group.skugrId || "";
      worker.pageIndex = 0;
      emitProgress(worker);
      workerLog(
        worker,
        "info",
        `${konk} группа [${i + 1}/${items.length}] ${group.title}`,
      );

      let pageUrl = group.url;
      let groupFailed = false;
      try {
        while (pageUrl && !worker.stopRequested) {
          worker.pageIndex += 1;
          emitProgress(worker);
          worker.tabId = await openOrNavigate(worker.tabId, pageUrl);
          if (tabLooksRateLimited(worker.tabId, null)) {
            await pauseOnRateLimit(worker);
            continue;
          }

          let listing;
          if (konk === "air") {
            listing = await sendTabMessage(worker.tabId, { type: "GET_LISTING" });
            if (tabLooksRateLimited(worker.tabId, listing)) {
              await pauseOnRateLimit(worker);
              continue;
            }
            if (!isAirListingPayload(listing)) {
              throw new Error("empty air listing");
            }
          } else {
            listing = await sendTabMessage(worker.tabId, {
              type: "GET_LISTING_HTML",
            });
            if (tabLooksRateLimited(worker.tabId, listing)) {
              await pauseOnRateLimit(worker);
              continue;
            }
            if (!listing || typeof listing.html !== "string") {
              throw new Error("empty prom listing");
            }
          }

          let result =
            konk === "air"
              ? await fillAirPage(apiBase, jwt, konk, group, pageUrl, listing)
              : await fillPromPage(apiBase, jwt, konk, group, pageUrl, listing);

          if (result.res.status === 429) {
            await pauseOnRateLimit(worker);
            continue;
          }
          if (result.res.status === 422) {
            await delay(jitter(3000, 6000));
            worker.tabId = await openOrNavigate(worker.tabId, pageUrl);
            listing =
              konk === "air"
                ? await sendTabMessage(worker.tabId, { type: "GET_LISTING" })
                : await sendTabMessage(worker.tabId, {
                    type: "GET_LISTING_HTML",
                  });
            if (tabLooksRateLimited(worker.tabId, listing)) {
              await pauseOnRateLimit(worker);
              continue;
            }
            result =
              konk === "air"
                ? await fillAirPage(apiBase, jwt, konk, group, pageUrl, listing)
                : await fillPromPage(
                    apiBase,
                    jwt,
                    konk,
                    group,
                    pageUrl,
                    listing,
                  );
          }
          if (result.res.status === 401 || result.res.status === 403) {
            worker.stopRequested = true;
            break;
          }
          if (!result.res.ok) {
            groupFailed = true;
            worker.error += 1;
            workerLog(
              worker,
              "error",
              `${konk} fill ${result.res.status} ${result.body.code || ""} ${result.body.message || ""}`,
              result.body.code,
            );
            emitProgress(worker);
            break;
          }
          const data = result.body.data || {};
          workerLog(
            worker,
            "ok",
            `${konk} стр.${worker.pageIndex} products=${data.productsOnPage}`,
          );
          pageUrl = data.nextPageUrl || null;
          if (pageUrl) {
            await delay(
              jitter(
                settings[STORAGE_KEYS.pageMinMs],
                settings[STORAGE_KEYS.pageMaxMs],
              ),
            );
          }
        }
        if (!groupFailed && !worker.stopRequested) {
          worker.saved += 1;
          emitProgress(worker);
        }
      } catch (err) {
        worker.error += 1;
        workerLog(
          worker,
          "error",
          `${konk} ${group.title}: ${err instanceof Error ? err.message : String(err)}`,
        );
        emitProgress(worker);
      } finally {
        await closeWorkerTab(worker);
      }

      if (!worker.stopRequested && i < items.length - 1) {
        await delay(
          jitter(
            settings[STORAGE_KEYS.groupMinMs],
            settings[STORAGE_KEYS.groupMaxMs],
          ),
        );
      }
    }
  } catch (err) {
    worker.error += 1;
    workerLog(
      worker,
      "error",
      err instanceof Error ? err.message : String(err),
    );
  } finally {
    await finishWorker(worker, worker.stopRequested);
  }
}

async function startWorkers(mode, konkName, credentials) {
  if (credentials) {
    await applyCredentials(credentials.apiBase, credentials.jwt);
  }

  const settings = await getSettings();
  const apiBase = normalizeApiBase(settings[STORAGE_KEYS.apiBase]);
  const jwt = String(settings[STORAGE_KEYS.jwt] || "").trim();
  const konks = selectedKonks(konkName);

  if (!apiBase || !jwt) {
    log({ level: "error", message: "Заполни API origin и JWT" });
    return {
      ok: false,
      code: "MISSING_CREDENTIALS",
      message: "Заполни API origin и JWT",
    };
  }
  if (konks.length === 0) {
    log({ level: "error", message: "Неизвестный konk" });
    return { ok: false, code: "UNKNOWN_KONK", message: "Неизвестный konk" };
  }

  const started = [];
  const busy = [];
  for (const konk of konks) {
    const existing = workers.get(konk);
    if (existing && existing.running) {
      busy.push(konk);
      log({
        level: "warn",
        message: `${konk} уже запущено (${existing.mode})`,
        konk,
        mode: existing.mode,
      });
      continue;
    }
    const worker = createWorker(konk, mode);
    workers.set(konk, worker);
    started.push(konk);
    const runner = mode === "fill" ? runFillWorker : runCompensationWorker;
    void runner(worker);
  }

  if (started.length === 0) {
    return {
      ok: false,
      code: "BUSY",
      message: `Уже запущено: ${busy.join(", ")}`,
      busy,
    };
  }

  return { ok: true, started, busy };
}

function stopWorkers(konkName) {
  const konks = selectedKonks(konkName || "all");
  const stopped = [];
  for (const konk of konks) {
    const worker = workers.get(konk);
    if (worker && worker.running) {
      worker.stopRequested = true;
      stopped.push(konk);
      workerLog(worker, "warn", "Stop запрошен");
    }
  }
  return { ok: true, stopped };
}

function isSpaMessage(type) {
  return typeof type === "string" && type.startsWith("BTW_CLIENT_SCRAPE_");
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || typeof message.type !== "string") {
    return undefined;
  }

  const type = message.type;

  if (type === MESSAGE.PING || type === "PING") {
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

  if (
    type === MESSAGE.START_COMPENSATION ||
    type === "START_COMPENSATION"
  ) {
    void startWorkers("compensate", message.konkName, {
      apiBase: message.apiBase,
      jwt: message.jwt,
    }).then((result) => {
      sendResponse({
        type: MESSAGE.START_RESULT,
        requestId: message.requestId,
        ...result,
      });
    });
    return true;
  }

  if (type === MESSAGE.START_FILL || type === "START_FILL") {
    void startWorkers("fill", message.konkName, {
      apiBase: message.apiBase,
      jwt: message.jwt,
    }).then((result) => {
      sendResponse({
        type: MESSAGE.START_RESULT,
        requestId: message.requestId,
        ...result,
      });
    });
    return true;
  }

  if (type === MESSAGE.STOP || type === "STOP") {
    const result = stopWorkers(message.konkName || "all");
    sendResponse({
      type: MESSAGE.STOP_RESULT,
      requestId: message.requestId,
      ...result,
    });
    return undefined;
  }

  if (isSpaMessage(type)) {
    sendResponse({
      type: MESSAGE.START_RESULT,
      requestId: message.requestId,
      ok: false,
      code: "UNKNOWN_MESSAGE",
    });
  }

  return undefined;
});
