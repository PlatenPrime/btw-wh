# Фронтенд: клиентская компенсация Air + Balun + Dojdevik

Страница `/sku/client-scrape` (сайдбар **Зрізи → Клієнтський зріз**) дозаполняет сегодняшние missing/`-1` срезы трёх konk и отдельно fill товарных групп.

Схема как у старого Air: unpacked-расширение `extensions/btw-client-scrape` только открывает first-party вкладку и возвращает HTML / cart / listing. Очередь, паузы и запись на backend делает SPA через сессионный JWT. Вкладка пульта должна оставаться открытой.

Старые Air-алиасы `/api/sku-slices/client/air/*` остаются. Для новой страницы — generic `/api/sku-slices/client/:konkName/*`.

## Что показать

- Три очереди компенсации: `GET /api/sku-slices/client/air/pending`, `.../balun/pending`, `.../dojdevik/pending`.
- Для каждой: остаток `remaining / total`, дата среза, `rotation`, грубый ETA при ~1000 стр/час.
- Ниже — три очереди fill: `GET /api/skugrs/client/:konkName/pending`.
- У каждого konk свои Start / Stop. Параллельный запуск открывает отдельную вкладку на konk.
- Компенсация и fill одного konk вместе не стартуют.
- Start проверяет расширение и крутит очередь в SPA. JWT расширению не передаётся.
- Прогресс: остаток уменьшается по ходу, текущий товар, saved / skipped / errors, пауза 429.
- Ошибки не рендерят всю очередь: только список ошибок + «Повторити» / «Повторити помилки».
- 401/403 останавливают очередь этого konk. Остальное — ошибка позиции, очередь едет дальше.

Если расширения нет — unpacked Chrome extension (`extensions/btw-client-scrape`, после обновления Reload). Content scripts витрин — classic entry (`contentAir.entry.js` / `contentProm.entry.js`) с dynamic `import()`.

Связь SPA ↔ расширение: `PING`, `CAPTURE_PRODUCT`, `CAPTURE_LISTING`, `CLOSE_KONK`.

## Темп

Целевой цикл одной страницы: jitter **3200–4000 ms** (среднее ≈ 3.6 с → ≈ 1000 страниц/час на konk). Пауза добирает остаток цикла; если capture+PUT уже дольше — extra pause 0. Паузы 10–20 с между группами fill нет. HTTP 429 — пауза 15–30 мин и повтор той же страницы.

Три konk параллельно: каждый держит свои ~1000/час.

## Контракт срезов

Pending item: `{ skuId, productId, title, url }`.

PUT body:

- Air: `{ sourceUrl, html }`
- Prom OOS: `{ sourceUrl, html }`
- Prom in-stock: `{ sourceUrl, html, cart: { quantity, graphqlPrice } }`

`sourceUrl` = `Sku.url`. Ответ PUT: `{ status, date, productId, stock, price }`.

In-stock Prom без `cart` — 422 `CART_REQUIRED`. Сервер остаток не выдумывает.

Prom cart в расширении: `x-web-device: desktop`, CSRF из cookie, add → clamp `10_000_000_000` → `DELETE /remote/shopping_cart/remove_item`. Dojdevik пачки нормализует сервер на PUT.

## Fill групп

- `GET /api/skugrs/client/:konkName/pending`
- Air: `POST .../fill-page` с разобранными карточками
- Balun/Dojdevik: `POST .../fill-page` с HTML листинга; следующая страница — `/page_N`

Серверный `fill-skus` для idle konk отвечает задачей с `CLIENT_INGEST_REQUIRED`.

## Live stock

`GET /api/skus/id/:id/stock` и browser stock для air/balun/dojdevik при idle не ходят на сайт: сервер отдаёт `-1/-1` → 404.

## Ограничения UI

- Прогон требует открытую вкладку SPA и Chrome с расширением.
- 429 на витрине — пауза SPA 15–30 мин и повтор того же SKU, не стоп очереди.
- Домашний IP тоже могут ограничить на полном каталоге.

Роль: ADMIN.
