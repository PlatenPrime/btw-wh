import { parseAirListingFromDocument } from "./parseAirListing.js";
import { isClientCaptchaDocument } from "./detectClientCaptcha.js";
import { isClientRateLimitedDocument } from "./detectClientRateLimit.js";

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (isClientCaptchaDocument(document, location.href)) {
    sendResponse({
      captchaRequired: true,
      html: document.documentElement.outerHTML,
    });
    return false;
  }
  if (isClientRateLimitedDocument(document)) {
    sendResponse({ rateLimited: true, html: document.documentElement.outerHTML });
    return false;
  }
  if (message && message.type === "GET_LISTING") {
    sendResponse(parseAirListingFromDocument(document, location.href));
    return false;
  }
  if (message && message.type === "GET_PRODUCT_HTML") {
    sendResponse({
      html: document.documentElement.outerHTML,
      sourceUrl: location.href,
      httpStatus: 200,
    });
    return false;
  }
  return false;
});
