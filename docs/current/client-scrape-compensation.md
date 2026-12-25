# Фронтенд: клиентская компенсация Air + Balun + Dojdevik

Страница `/sku/client-scrape` (сайдбар **Зрізи → Клієнтський зріз**) дозаполняет сегодняшние missing/`-1` срезы трёх konk и отдельно fill товарных групп.

Схема как у старого Air: unpacked-расширение `extensions/btw-client-scrape` только открывает first-party вкладку и возвращает HTML / cart / listing. Очередь, паузы и запись на backend делает SPA через сессионный JWT. Вкладка пульта должна оставаться открытой.

Старые Air-алиасы `/api/sku-slices/client/air/*` остаются. Для новой страницы — generic `/api/sku-slices/client/:konkName/*`.

## Что показать

- Три очереди компенсации: `GET /api/sku-slices/client/air/pending`, `.../balun/pending`, `.../dojdevik/pending`.
- Для каждой: остаток `remaining / total`, дата среза, `rotation`, ETA по фактическому темпу текущего прогона (до первых SKU — ориентир ~1000 стр/час).
- Если у предыдущего дня среза ещё есть missing/`-1`, на карточке компенсации есть переключатель **Відкритий зріз** / **Попередній день**. PUT пишет в выбранный день. Во время прогона дату менять нельзя.
- Ниже — три очереди fill: `GET /api/skugrs/client/:konkName/pending`.
- У каждого konk свои Start / Stop. Параллельный запуск открывает вкладки разных konk. У Air одна вкладка; у Balun/Dojdevik компенсация держит HTML-вкладку и cart-вкладку.
- Компенсация и fill одного konk вместе не стартуют.
- Start проверяет расширение и крутит очередь в SPA. JWT расширению не передаётся.
- Прогресс: остаток уменьшается по ходу, текущий товар, saved / skipped / errors, пауза 429.
- Ошибки не раскрывают карточку списком: кнопка «Помилки (N)» открывает диалог с «Повторити» / «Повторити помилки».
- 401/403 останавливают очередь этого konk. Три одинаковые системные ошибки Prom подряд (`cart_list_failed`, `Failed to fetch` / `FETCH_FAILED`, `csrf_missing`, `CAPTURE_FAILED`) тоже останавливают этот konk, remaining не сгорает. Остальное — ошибка позиции, очередь едет дальше.

Если расширения нет — unpacked Chrome extension (`extensions/btw-client-scrape`, после обновления Reload). Content scripts витрин — classic entry (`contentAir.entry.js` / `contentProm.entry.js`) с dynamic `import()`.

Связь SPA ↔ расширение: `PING`, `CAPTURE_PRODUCT`, `CAPTURE_LISTING`, `CLOSE_KONK`.

## Темп

Целевой цикл одной страницы: jitter **3200–4000 ms** (среднее ≈ 3.6 с → ≈ 1000 страниц/час на konk). Пауза добирает остаток цикла; если capture+PUT уже дольше — extra pause 0. Паузы 10–20 с между группами fill нет. HTTP 429 — пауза 15–30 мин и повтор той же страницы. В момент 429 SPA сразу шлёт в чат аналитики `POST /api/telegram/send` (`destination: analytics`), без ночной cron-отсрочки. Ошибка Telegram паузу не отменяет.

Три konk параллельно: каждый целится в свои ~1000/час. Клиентский Prom идёт с домашнего IP; 429 остаётся стоп-краном на 15–30 мин.

Prom in-stock: HTML-вкладка отдаёт карточку, cart-вкладка снимает остаток по `productId` (CSRF из cookie, без повторной навигации на карточку). Cart-вкладка открывается на канонический storefront `/ua/` (`https://balun.com.ua/ua/`, `https://dojdevik.com.ua/ua/`). Если вкладка уже на том же origin, `complete` и это не `/_ips/` / captcha, повторной навигации нет: редирект `/` ↔ `/ua/` не повод для `tabs.update`. После первой загрузки ждём стабильный URL. Пока cart текущего SKU, HTML-вкладка уже грузит следующий (`prefetchUrl`). Корзина origin одна, probe строго последовательный. Цикл SKU ≈ `max(HTML следующего, cart+PUT текущего)`. OOS cart не вызывает.

Sweep корзины: пачка `DELETE`, leftover qty `0`, один list на проход. После успешного cleanup следующий SKU не делает стартовый list, пока корзина считается пустой. Инвариант тот же: после SKU корзина пустая, иначе `cart_not_empty`.

## Контракт срезов

Pending item: `{ skuId, productId, title, url }`.

PUT body:

- Air: `{ sourceUrl, html }`
- Prom OOS: `{ sourceUrl, html }`
- Prom in-stock: `{ sourceUrl, html, cart: { quantity, graphqlPrice } }`

`sourceUrl` = `Sku.url`. Ответ PUT: `{ status, date, productId, stock, price }`.

In-stock Prom без `cart` — 422 `CART_REQUIRED`. Сервер остаток не выдумывает.

Prom cart в расширении: `x-web-device: desktop`, CSRF из cookie (нет токена — `csrf_missing`, list не уходит). List корзины — `GET /midas/koshykUi/cartList/view?source=company_site` (`carts[].products[]`); GraphQL `Query.cartList` / `context` на витрине больше нет. Add и clamp остаются GraphQL. Перед add и после probe корзина читается и чистится до пустой (`DELETE remove_item` пачкой, leftover qty `0`, один list на проход). Пустой `carts: []` считается пустой корзиной. `Failed to fetch` — один retry после готовности документа. `CartItemsLimitReachedError` → полный sweep и один retry. Dojdevik пачки нормализует сервер на PUT.

## Fill групп

- `GET /api/skugrs/client/:konkName/pending`
- Air: `POST .../fill-page` с разобранными карточками
- Balun/Dojdevik: `POST .../fill-page` с HTML листинга; следующая страница — `/page_N`

Серверный `fill-skus` для idle konk отвечает задачей с `CLIENT_INGEST_REQUIRED`.

## Live stock

`GET /api/skus/id/:id/stock` и browser stock для air/balun/dojdevik при idle не ходят на сайт: сервер отдаёт `-1/-1` → 404.

## Ограничения UI

- Прогон требует открытую вкладку SPA и Chrome с расширением.
- 429 на витрине или на PUT/fill API — пауза SPA 15–30 мин и повтор того же SKU, не стоп очереди. Параллельно уходит алерт в чат аналитики; повторный 429 после паузы шлёт новое сообщение.
- Капча / Bot protection — проблемная вкладка konk (HTML или cart) выводится на передний план, очередь этого konk ждёт ручного прохождения. Polling не перезагружает вкладку капчи. Автопрохождения капчи нет.
- Домашний IP тоже могут ограничить на полном каталоге.

Роль: ADMIN.
