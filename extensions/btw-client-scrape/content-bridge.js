// Реле між сторінкою SPA (window.postMessage) та service worker (chrome.runtime).
// Інжектиться лише на origin SPA (див. manifest content_scripts.matches).

(function () {
  const MESSAGE = self.BTW_CLIENT_SCRAPE_MESSAGE;
  if (!MESSAGE) {
    return;
  }

  const RELAYABLE = new Set([
    MESSAGE.PING,
    MESSAGE.GET_STATUS,
    MESSAGE.CAPTURE_PRODUCT,
    MESSAGE.CAPTURE_LISTING,
    MESSAGE.CLOSE_KONK,
  ]);

  window.addEventListener("message", (event) => {
    if (event.source !== window) return;

    const data = event.data;
    if (!data || typeof data.type !== "string" || !RELAYABLE.has(data.type)) {
      return;
    }

    chrome.runtime.sendMessage(data, (response) => {
      if (chrome.runtime.lastError) {
        const failType =
          data.type === MESSAGE.PING
            ? MESSAGE.PONG
            : data.type === MESSAGE.GET_STATUS
              ? MESSAGE.STATUS
              : data.type === MESSAGE.CLOSE_KONK
                ? MESSAGE.CLOSE_KONK_RESULT
                : MESSAGE.CAPTURE_RESULT;
        window.postMessage(
          {
            type: failType,
            requestId: data.requestId,
            ok: false,
            error: {
              code: "EXTENSION_UNAVAILABLE",
              message:
                chrome.runtime.lastError.message || "Розширення недоступне",
            },
          },
          window.location.origin,
        );
        return;
      }
      if (response) {
        window.postMessage(response, window.location.origin);
      }
    });
  });
})();
