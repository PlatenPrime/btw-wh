# BTW Client Scrape (Chrome unpacked)

Розширення лише знімає first-party сторінки Air, Balun і Dojdevik. Чергу, паузи і `PUT`/`POST` на backend веде SPA `/sku/client-scrape`. JWT у розширенні не зберігається.

Контракт: `docs/current/client-scrape-compensation.md`.

## Установка

1. Chrome → `chrome://extensions` → Developer mode → Load unpacked → `extensions/btw-client-scrape`.
2. Після кожного оновлення натисни Reload unpacked. Поточна версія `1.3.3`.
3. Пульт — `/sku/client-scrape` (роль ADMIN). Вкладка SPA має лишатися відкритою на час прогону.
4. Popup показує лише статус вкладок konk.

## Поведінка

- `CAPTURE_PRODUCT`: відкриває/оновлює фонову вкладку konk, повертає HTML. Для in-stock Prom ще cart outcome. Optional `prefetchUrl` для Balun/Dojdevik: HTML-вкладка вантажить наступний SKU, поки cart-вкладка знімає залишок поточного.
- `CAPTURE_LISTING`: Air — розібрані картки, Prom — HTML лістингу. Fill лишається на одній вкладці.
- GraphQL cart: заголовок `x-web-device: desktop`, CSRF з cookie `csrf_token_company_site`, `productId` числом. List корзини — `GET /midas/koshykUi/cartList/view?source=company_site`, не GraphQL `cartList`. Cart-вкладка Prom відкривається на `/ua/` і не перезавантажується через language redirect `/` ↔ `/ua/`. Sweep знімає позиції пачкою (`DELETE`, leftover qty `0`) з одним list на прохід. Після успішного cleanup наступний SKU пропускає стартовий list. Ліміт позицій → повний sweep і один retry add. Немає CSRF — `csrf_missing`, list не шлеться.
- HTTP 429 / rate-limit HTML повертається в SPA; паузу 15–30 хв робить сторінка.
- Сторінка Bot protection / reCAPTCHA / `_ips` повертає `captchaRequired`. Розширення фокусує проблемну вкладку, SPA ставить чергу konk на паузу і polling не перезавантажує вкладку. Капчу проходить оператор вручну.
- Air — одна вкладка на konk. Prom — дві вкладки: HTML і cart. Різні konk можуть зніматися паралельно. Корзина одного origin лишається послідовною.
