const statusEl = document.getElementById("status");

async function refresh() {
  try {
    const response = await chrome.runtime.sendMessage({
      type: "BTW_CLIENT_SCRAPE_GET_STATUS",
      requestId: `popup-${Date.now()}`,
    });
    const tabs = response && response.data && Array.isArray(response.data.tabs)
      ? response.data.tabs
      : [];
    if (tabs.length === 0) {
      statusEl.textContent = "Розширення готове. Вкладки konk закриті.";
      return;
    }
    statusEl.textContent = tabs
      .map((tab) => {
        if (tab.konk === "balun" || tab.konk === "dojdevik") {
          const html = tab.htmlTabOpen ? "html" : "—";
          const cart = tab.cartTabOpen ? "cart" : "—";
          const state = tab.busy ? "capture" : tab.tabOpen ? `${html}+${cart}` : "idle";
          return `${tab.konk}: ${state}`;
        }
        const state = tab.busy ? "capture" : tab.tabOpen ? "вкладка" : "idle";
        return `${tab.konk}: ${state}`;
      })
      .join(" · ");
  } catch (err) {
    statusEl.textContent =
      err instanceof Error ? err.message : "Немає відповіді service worker";
  }
}

document.getElementById("refresh").addEventListener("click", () => {
  void refresh();
});

void refresh();
