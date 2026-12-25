const CAPTCHA_TEXT_RE =
  /bot protection|я не робот|i.?m not a robot|перевірка безпеки|проверка безопасности/i;

function readText(value) {
  return String(value || "").trim();
}

export function isClientCaptchaDocument(doc, href) {
  const url = String(href || (doc && doc.location && doc.location.href) || "");
  if (/\/_ips\//i.test(url)) {
    return true;
  }

  const title = readText(doc && doc.title);
  const headingEl =
    doc && typeof doc.querySelector === "function" ? doc.querySelector("h1") : null;
  const heading = headingEl ? readText(headingEl.textContent) : "";
  if (CAPTCHA_TEXT_RE.test(title) || CAPTCHA_TEXT_RE.test(heading)) {
    return true;
  }

  if (!doc || typeof doc.querySelector !== "function") {
    return false;
  }

  const hasProductMarkup = Boolean(
    doc.querySelector('[data-qaid="presence_data"]') ||
      doc.querySelector("#max-product-quantity") ||
      doc.querySelector('li[data-qaid="product-block"]'),
  );
  if (hasProductMarkup) {
    return false;
  }

  const recaptcha = doc.querySelector(
    'iframe[src*="recaptcha"], iframe[src*="captcha"], .g-recaptcha, #g-recaptcha',
  );
  if (recaptcha) {
    return true;
  }

  const bodyText = readText(doc.body && (doc.body.innerText || doc.body.textContent));
  return CAPTCHA_TEXT_RE.test(bodyText);
}
