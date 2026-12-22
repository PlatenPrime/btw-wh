# BTW Client Scrape (Chrome unpacked)

Одно расширение для клиентского scrape Air, Balun и Dojdevik: компенсация сегодняшних `-1`/missing срезов и refill товарных групп.

Контракт API: `docs/current/client-scrape-compensation.md`.

## Установка

1. Chrome → `chrome://extensions` → Developer mode → Load unpacked → `extensions/btw-client-scrape`.
2. После каждого обновления расширения нажми Reload на карточке unpacked. Текущая версия `1.1.1`: content scripts витрин грузятся через classic entry + dynamic `import()`, иначе Chrome не регистрирует listener и scrape падает с `Receiving end does not exist`.
3. Рабочий пульт — страница SPA `/sku/client-scrape` (роль ADMIN). JWT и API origin страница передаёт сама из сессии.
4. Popup остаётся запасным: API origin, JWT, jitter, Compensate / Fill / Stop.

JWT лежит в `chrome.storage.local`. В git токен не клади.

## Поведение

- Компенсация: `GET /api/sku-slices/client/:konk/pending`, first-party карточка, `PUT /api/sku-slices/client/:konk/sku/:skuId`.
- Air PUT шлёт HTML. Prom OOS с presence шлёт HTML без cart. In-stock Prom делает GraphQL add/change/cleanup на origin витрины и шлёт cart outcome.
- Fill: `GET /api/skugrs/client/:konk/pending`. Air — разобранные карточки, Prom — HTML листинга.
- HTTP 429: пауза 15–30 мин и повтор того же SKU/страницы, очередь не abortится.
- Lock на konk: компенсация и fill одного конкурента не идут вместе. Разные konk можно запускать параллельно, у каждого своя вкладка.
- `all` в popup стартует три независимых worker, без последовательной очереди.
- SPA общается с расширением через content-bridge на origin приложения (`localhost`, `127.0.0.1`, `https://btw-wh.vercel.app`).
