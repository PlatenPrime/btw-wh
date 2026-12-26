# Фронтенд: клиентская компенсация Air + Balun + Dojdevik

Страница `/sku/client-scrape` (сайдбар **Зрізи → Клієнтський зріз**) дозаполняет сегодняшние missing/`-1` срезы трёх konk и отдельно fill товарных групп.

Схема как у старого Air: unpacked-расширение `extensions/btw-client-scrape` только открывает first-party вкладку и возвращает slim HTML / cart / listing. HTML — фрагмент узлов серверного парсера, не полный `outerHTML` документа. Очередь, паузы и запись на backend делает SPA через сессионный JWT. Вкладка пульта должна оставаться открытой.

Старые Air-алиасы `/api/sku-slices/client/air/*` остаются. Для новой страницы — generic `/api/sku-slices/client/:konkName/*`.

## Что показать

- Три очереди компенсации: `GET /api/sku-slices/client/air/pending`, `.../balun/pending`, `.../dojdevik/pending`.
- Для каждой: остаток съёма `remaining / total`, дата среза, `rotation`, ETA по фактическому темпу съёма (пока выборка маленькая — `—`). На карточке компенсации две линии: **Зняття** (какой SKU берём у конкурента) и **Запис** (какой SKU пишется на сервер, сколько PUT уже в полёте и сколько ждут в очереди). Длинные названия SKU обрезаются в одну строку, полное имя — в `title`.
- Если у предыдущего дня среза ещё есть missing/`-1`, на карточке компенсации есть переключатель **Відкритий зріз** / **Попередній день**. PUT пишет в выбранный день. Во время прогона дату менять нельзя.
- Ниже — три очереди fill: `GET /api/skugrs/client/:konkName/pending`.
- У каждого konk свои Start / Stop. Параллельный запуск открывает вкладки разных konk. У каждого konk одна вкладка.
- Компенсация и fill одного konk вместе не стартуют.
- Start проверяет расширение и крутит очередь в SPA. JWT расширению не передаётся.
- Прогресс: съём и запись показаны отдельно, текущий SKU съёма, текущий SKU записи, saved / skipped / errors, пауза 429, капча.
- Ошибки не раскрывают карточку списком: кнопка «Помилки (N)» открывает диалог с «Повторити» / «Повторити помилки».
- 401/403 останавливают очередь этого konk. Три одинаковые системные ошибки Prom подряд (`cart_list_failed`, `Failed to fetch` / `FETCH_FAILED`, `csrf_missing`, `CAPTURE_FAILED`) тоже останавливают этот konk, remaining не сгорает. Остальное — ошибка позиции, очередь едет дальше.

Если расширения нет — unpacked Chrome extension (`extensions/btw-client-scrape`, после обновления Reload). Content scripts витрин — classic entry (`contentAir.entry.js` / `contentProm.entry.js`) с dynamic `import()`.

Связь SPA ↔ расширение: `PING`, `CAPTURE_PRODUCT`, `CAPTURE_LISTING`, `CLOSE_KONK`.

## Темп

Очередь идёт со скоростью витрины: искусственного цикла 3.2–4 с и jitter больше нет. Компенсация не ждёт ответ PUT: после успешного capture payload сразу уходит на сервер, до 4 PUT параллельно на один konk. Если незакрытых записей уже 4, съём следующего SKU ждёт свободный слот — линии съёма и записи расходятся максимум на 4 позиции. Fill по-прежнему ждёт `fill-page`, потому что оттуда приходит `nextPageUrl`. HTTP 429 — минимум 10 мин паузы, затем очередь не продолжается, пока капча не снята. Параллельные 429 на PUT одного konk входят в одну общую паузу. В момент 429 SPA сразу шлёт в чат аналитики `POST /api/telegram/send` (`destination: analytics`), без ночной cron-отсрочки. Ошибка Telegram паузу не отменяет.

Три konk параллельно. Клиентский Prom идёт с домашнего IP; 429 остаётся стоп-краном: минимум 10 мин, дальше капча.

Prom in-stock: одна вкладка открывает карточку, снимает HTML и на той же странице probe cart по `productId` (CSRF из cookie). Корзина origin одна, probe строго последовательный. Съём следующего SKU не ждёт PUT текущего, пока хвост записи меньше 4. OOS cart не вызывает.

Sweep корзины: пачка `DELETE`, leftover qty `0`, один list на проход. После успешного cleanup следующий SKU не делает стартовый list, пока корзина считается пустой. Инвариант тот же: после SKU корзина пустая, иначе `cart_not_empty`.

## Контракт срезов

Pending item: `{ skuId, productId, title, url }`.

PUT body:

- Air: `{ sourceUrl, html, httpStatus? }` — quantity, цена, kod
- Prom OOS: `{ sourceUrl, html, httpStatus? }` — цена, presence, artikul, для Dojdevik ещё фасовка
- Prom in-stock: `{ sourceUrl, html, cart: { quantity, graphqlPrice }, httpStatus? }`
- 404/410 карточки: `{ sourceUrl, html, httpStatus: 404|410 }` — сервер пишет `stock: -1`, `price: -1`, cart не нужен

`sourceUrl` = `Sku.url`. Ответ PUT: `{ status, date, productId, stock, price }`.

In-stock Prom без `cart` — 422 `CART_REQUIRED`. Сервер остаток не выдумывает. HTTP 404/410 витрины — штатный негативный исход `-1/-1`, не `PARSE_FAILED`.

Prom cart в расширении: `x-web-device: desktop`, CSRF из cookie (нет токена — `csrf_missing`, list не уходит). List корзины — `GET /midas/koshykUi/cartList/view?source=company_site` (`carts[].products[]`); GraphQL `Query.cartList` / `context` на витрине больше нет. Add и clamp остаются GraphQL. Перед add и после probe корзина читается и чистится до пустой (`DELETE remove_item` пачкой, leftover qty `0`, один list на проход). Пустой `carts: []` считается пустой корзиной. `Failed to fetch` — один retry после готовности документа. `CartItemsLimitReachedError` → полный sweep и один retry. Dojdevik пачки нормализует сервер на PUT.

## Fill групп

- `GET /api/skugrs/client/:konkName/pending`
- Air: `POST .../fill-page` с разобранными карточками
- Balun/Dojdevik: `POST .../fill-page` с slim HTML листинга (карточки + `rel=next`); следующая страница — `/page_N`

Серверный `fill-skus` для idle konk отвечает задачей с `CLIENT_INGEST_REQUIRED`.

## Live stock

`GET /api/skus/id/:id/stock` и browser stock для air/balun/dojdevik при idle не ходят на сайт: сервер отдаёт `-1/-1` → 404.

## Ограничения UI

- Прогон требует открытую вкладку SPA и Chrome с расширением.
- 429 на витрине или на PUT/fill API — минимум 10 мин паузы, съём и новые записи стоят. После паузы очередь смотрит ту же вкладку. Если капча ещё висит — ждём оператора без лимита времени. Пока капча не снята, не снимаем и не пишем. Параллельно уходит алерт в чат аналитики; повторный 429 после возобновления шлёт новое сообщение.
- Капча / Bot protection — вкладка konk выводится на передний план, очередь этого konk ждёт ручного прохождения. Polling не перезагружает вкладку капчи. Автопрохождения капчи нет. Капча без 429 сразу стопорит съём и запись.
- Домашний IP тоже могут ограничить на полном каталоге.

Роль: ADMIN.
