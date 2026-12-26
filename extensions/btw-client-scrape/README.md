# BTW Client Scrape (Chrome unpacked)

Розширення лише знімає first-party сторінки Air, Balun і Dojdevik. Чергу, паузи і `PUT`/`POST` на backend веде SPA `/sku/client-scrape`. JWT у розширенні не зберігається.

Контракт: `docs/current/client-scrape-compensation.md`.

## Установка

1. Chrome → `chrome://extensions` → Developer mode → Load unpacked → `extensions/btw-client-scrape`.
2. Після кожного оновлення натисни Reload unpacked. Поточна версія `1.3.8`.
3. Пульт — `/sku/client-scrape` (роль ADMIN). Вкладка SPA має лишатися відкритою на час прогону.
4. Popup показує лише статус вкладок konk.

## Поведінка

- `CAPTURE_PRODUCT`: відкриває/оновлює фонову вкладку konk, повертає slim HTML (лише вузли серверного парсера) і `httpStatus` main-frame. Для in-stock Prom cart outcome знімається на тій самій вкладці картки. HTTP 404/410 cart не знімає: SPA шле статус на PUT, сервер пише `-1/-1`.
- `CAPTURE_LISTING`: Air — розібрані картки, Prom — slim HTML лістингу (картки, buy-button, `rel=next`). Fill лишається на одній вкладці.
- GraphQL cart: заголовок `x-web-device: desktop`, CSRF з cookie `csrf_token_company_site`, `productId` числом. List корзини — `GET /midas/koshykUi/cartList/view?source=company_site`, не GraphQL `cartList`. Sweep знімає позиції пачкою (`DELETE`, leftover qty `0`) з одним list на прохід. Після успішного cleanup наступний SKU пропускає стартовий list. Ліміт позицій → повний sweep і один retry add. Немає CSRF — `csrf_missing`, list не шлеться.
- HTTP 429 / rate-limit HTML повертається в SPA разом із `captchaRequired`, якщо на сторінці challenge. Паузу мінімум 10 хв і стопор капчі робить сторінка.
- Сторінка Bot protection / reCAPTCHA / `_ips` повертає `captchaRequired`. Розширення фокусує проблемну вкладку, SPA ставить чергу konk на паузу і polling не перезавантажує вкладку. Капчу проходить оператор вручну. Поки капча не знята, SPA не знімає і не пише.
- На кожен konk одна вкладка. Різні konk можуть зніматися паралельно. Корзина одного origin лишається послідовною.
