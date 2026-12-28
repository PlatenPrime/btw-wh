# API коробок (Boxes)

Ендпоінти довідника типів коробок. Читання доступне ролі USER і вище; створення та оновлення — EDITOR і вище; видалення — ADMIN і вище.

Концепція модуля: [документація модуля](../modules/boxes.md).

Ендпоінти, HTTP-методи й умови доступу: [Матриця доступу](access-matrix.md) — розділ `/api/boxes`.

## Ендпоінти

### GET `/api/boxes`

Посторінковий список коробок із пошуком. Сортування за `artikul` за зростанням.

**Доступ:** checkAuth + checkRoles(USER).

**Запит:** query — `page` (number, за замовчуванням 1), `limit` (1–100, за замовчуванням 10), `search` (string, опційно; пошук за `artikul` і `barcodes`).

**Відповідь 200:** `{ message: string, data: Array<Box>, pagination: { page, limit, total, totalPages } }`.

**Помилки:** 400 (невалідні query), 401, 403, 500.

---

### GET `/api/boxes/all`

Повна колекція коробок без пагінації, пошуку і query-параметрів. Сортування за `artikul` за зростанням.

**Доступ:** checkAuth + checkRoles(USER).

**Запит:** без тіла і query.

**Відповідь 200:** `{ message: string, data: Array<Box> }`.

**Помилки:** 401, 403, 500.

---

### GET `/api/boxes/id/:id`

Отримання коробки за id.

**Доступ:** checkAuth + checkRoles(USER).

**Запит:** path-параметр `id` — MongoDB ObjectId.

**Відповідь 200:** `{ message: string, data: Box }`.

**Помилки:** 400 (невалідний id), 401, 403, 404 (коробку не знайдено), 500.

---

### GET `/api/boxes/bar/:barcode`

Точне отримання коробки за штрихкодом із масиву `barcodes`.

**Доступ:** checkAuth + checkRoles(USER).

**Запит:** path-параметр `barcode` — непорожній рядок.

**Відповідь 200:** `{ message: string, data: Box }`.

**Помилки:** 400 (порожній barcode), 401, 403, 404 (коробку не знайдено), 500.

---

### GET `/api/boxes/artikul/:artikul`

Усі коробки вказаного артикула. Якщо коробок немає, повертається порожній масив. Сортування за `artikul`, потім за `_id`.

**Доступ:** checkAuth + checkRoles(USER).

**Запит:** path-параметр `artikul` — рядок формату `XXXX-XXXX`.

**Відповідь 200:** `{ message: string, data: Array<Box> }`.

**Помилки:** 400 (невалідний artikul), 401, 403, 500.

---

### POST `/api/boxes`

Створення коробки. Артикул має існувати в каталозі Art. Кожен штрихкод має бути вільним у всій колекції.

**Доступ:** checkAuth + checkRoles(EDITOR).

**Запит body:**

- `artikul`: string (обов’язково, формат `XXXX-XXXX`)
- `barcodes`: string[] (обов’язково, мінімум один непорожній унікальний штрихкод)
- `quants`: number[] (обов’язково, мінімум одне унікальне додатне число)

**Відповідь 201:** `{ message: string, data: Box }`.

**Помилки:** 400 (валідація, за наявності — поле `errors`), 401, 403, 404 (артикул не знайдено), 409 (штрихкод уже зайнятий), 500.

---

### PATCH `/api/boxes/id/:id`

Часткове оновлення коробки. У body передаються лише поля, які потрібно змінити.

**Доступ:** checkAuth + checkRoles(EDITOR).

**Запит:** path-параметр `id` — MongoDB ObjectId. Body: `{ artikul?: string, barcodes?: string[], quants?: number[] }`.

**Відповідь 200:** `{ message: string, data: Box }`.

**Помилки:** 400 (валідація), 401, 403, 404 (коробку або артикул не знайдено), 409 (штрихкод уже зайнятий), 500.

---

### DELETE `/api/boxes/id/:id`

Видалення коробки за id.

**Доступ:** checkAuth + checkRoles(ADMIN).

**Запит:** path-параметр `id` — MongoDB ObjectId.

**Відповідь 200:** `{ message: string }`.

**Помилки:** 400 (невалідний id), 401, 403, 404 (коробку не знайдено), 500.

## Формат Box

У всіх відповідях, де повертається документ коробки:

- `_id`: string (MongoDB ObjectId)
- `artikul`: string — артикул формату `XXXX-XXXX`
- `barcodes`: string[] — штрихкоди коробки
- `quants`: number[] — можливі кількості позиції
- `createdAt`: Date (ISO рядок у JSON)
- `updatedAt`: Date (ISO рядок у JSON)
