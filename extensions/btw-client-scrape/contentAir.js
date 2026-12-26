import { parseAirListingFromDocument } from "./parseAirListing.js";
import { isClientCaptchaDocument } from "./detectClientCaptcha.js";
import { isClientRateLimitedDocument } from "./detectClientRateLimit.js";
import { slimAirProductHtml } from "./slimClientScrapeHtml.js";
import {
  isAirNotFoundDocument,
  isHttpNotFound,
  readNavigationHttpStatus,
} from "./detectClientNotFound.js";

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
      html: slimAirProductHtml(document),
    });
    return false;
  }
  if (block.captchaRequired || block.rateLimited) {
    sendResponse({
      ...block,
      html: slimAirProductHtml(document),
    });
    return false;
  }
  if (message && message.type === "GET_LISTING") {
    sendResponse(parseAirListingFromDocument(document, location.href));
    return false;
  }
  if (message && message.type === "GET_PRODUCT_HTML") {
    sendResponse({
      html: slimAirProductHtml(document),
      sourceUrl: location.href,
      notFound:
        isHttpNotFound(readNavigationHttpStatus()) || isAirNotFoundDocument(document),
    });
    return false;
  }
  return false;
});
