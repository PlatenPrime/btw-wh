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
    MESSAGE.START_COMPENSATION,
    MESSAGE.START_FILL,
    MESSAGE.STOP,
  ]);

  const PUSHABLE = new Set([
    MESSAGE.PROGRESS,
    MESSAGE.LOG,
    MESSAGE.DONE,
    MESSAGE.STATUS,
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
              : data.type === MESSAGE.STOP
                ? MESSAGE.STOP_RESULT
                : MESSAGE.START_RESULT;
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

  chrome.runtime.onMessage.addListener((message) => {
    if (!message || typeof message.type !== "string" || !PUSHABLE.has(message.type)) {
      return;
    }
    window.postMessage(message, window.location.origin);
  });
})();
