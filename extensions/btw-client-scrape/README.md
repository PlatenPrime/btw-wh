# BTW Client Scrape (Chrome unpacked)

Розширення лише знімає first-party сторінки Air, Balun і Dojdevik. Чергу, паузи і `PUT`/`POST` на backend веде SPA `/sku/client-scrape`. JWT у розширенні не зберігається.

Контракт: `docs/current/client-scrape-compensation.md`.

## Установка

1. Chrome → `chrome://extensions` → Developer mode → Load unpacked → `extensions/btw-client-scrape`.
2. Після кожного оновлення натисни Reload. Поточна версія `1.2.0`.
3. Пульт — `/sku/client-scrape` (роль ADMIN). Вкладка SPA має лишатися відкритою на час прогону.
4. Popup показує лише статус вкладок konk.

## Поведінка

- `CAPTURE_PRODUCT`: відкриває/оновлює фонову вкладку konk, повертає HTML. Для in-stock Prom ще cart outcome.
- `CAPTURE_LISTING`: Air — розібрані картки, Prom — HTML лістингу.
- GraphQL cart: заголовок `x-web-device: desktop`, CSRF з cookie `csrf_token_company_site`, `productId` числом. Add → change qty `10_000_000_000` → `DELETE /remote/shopping_cart/remove_item`. Qty `0` Prom зараз відхиляє.
- HTTP 429 / rate-limit HTML повертається в SPA; паузу 15–30 хв робить сторінка.
- Одна вкладка на konk, різні konk можуть зніматися паралельно.
