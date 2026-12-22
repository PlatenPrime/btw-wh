// Classic content script: MV3 не грузит content_scripts как ES module.
void import(chrome.runtime.getURL("contentAir.js")).catch((error) => {
  console.error("[btw-client-scrape] contentAir load failed", error);
});
