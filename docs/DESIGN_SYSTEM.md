# Design System — BTW-WH (web)

Единый источник правды для визуального слоя web-приложения.

## Принципы

1. **Depth** — слои (surface-0…3), elevation-тени, не плоский лист.
2. **Restraint** — glass на карточках (surface-2) и overlay (surface-3); не на каждой ячейке `<td>` таблицы. Насыщенный цвет — у кнопок и CTA.
3. **Color = action** — насыщенность у кнопок и CTA; карточки и фон спокойные. Серии графиков — приглушённые `--chart-*`: `--chart-1` залишок, `--chart-2` продажі, `--chart-4` ціна, `--chart-5` виручка. Круговые диаграммы берут отдельный категориальный порядок `PIE_CHART_COLORS` с яркими `--chart-3/7/8/9/10`.
4. **Motion** — декоративные анимации с `motion-reduce:animate-none`. См. раздел [Motion](#motion) ниже.
5. **Tokens only** — без `gray-*`, `bg-white`, `hsl(var(--primary))` при OKLCH-токенах.

## Motion

Появление контента после скелетона — единый паттерн, не ad-hoc `animate-in` на карточках.

| Компонент / token | Когда |
| ----------------- | ----- |
| [`ContentReveal`](web/src/components/shared/motion/ContentReveal.tsx) | Блок после загрузки: внутри `DataRefetchOverlay`, в fetcher'ах без overlay, Suspense fallback→content. `lockMotion` — глушит stagger на refetch/пагинации |
| [`ContentRevealStagger`](web/src/components/shared/motion/ContentReveal.tsx) | Grid/list: прямые дети (карточки) с каскадом 50 ms, cap на 12+ элементов |
| `motion.revealBlock` / `motion.revealItem` | [`web/src/lib/motion.ts`](web/src/lib/motion.ts) — классы для кастомных обёрток |
| `content-reveal-stagger` | CSS utility в [`index.css`](web/src/index.css) — nth-child delays |

**Правила:**

- Анимация только при **первом mount** (skeleton → data). Background refetch, пагинация и `keepPreviousData` не переигрывают stagger: `lockMotion` на overlay / refetch глушит каскад, новые карточки появляются сразу.
- `prefers-reduced-motion: reduce` → `motion-reduce:animate-none` (мгновенное появление).
- **Anti-pattern:** `animate-in` на отдельных `GridTileCard` / `ListRowCard` — каскад задаётся на контейнере списка.

## Surface levels

| Token | Роль | Tailwind |
| ----- | ---- | -------- |
| `--surface-0` | Страница, ambient canvas + mesh | `background-color: var(--background)` + `--gradient-page-ambient` |
| `--surface-1` | Sidebar, header, filter bar | `bg-sidebar`, `bg-surface-1` |
| `--surface-2` | Card, input | `bg-card`, `bg-surface-2` |
| `--surface-3` | Popover, dialog, dropdown | `bg-popover`, `bg-surface-3` |

## Glass surfaces

Frosted glass: полупрозрачный фон + `backdrop-filter` + тонкая граница. Токены в `web/src/index.css` (`:root` / `.dark`).

| Token | Назначение |
| ----- | ---------- |
| `--glass-card-bg` / `--glass-card-border` / `--glass-card-highlight` | Карточки (~64% mix light и dark — лицо держит световой градиент, холст ещё просвечивает) |
| `--glass-inset-bg` | Variant `inset` в `Card` |
| `--glass-overlay-bg` | Dialog, sheet, popover, dropdown, select (~92% popover light / ~82% dark — почти непрозрачно, чтобы `text-muted-foreground` проходил WCAG на модалах) |
| `--glass-overlay-border` | Граница overlay (~70% border light / ~60% dark) |
| `--glass-panel-bg` | `FilterBar`, панели surface-1 |
| `--glass-section-bg` | Оболочка `SurfaceSection` (слабее карточек) |
| `--glass-blur` / `--glass-blur-sm` | Сила размытия (16px / 8px) |

| Utility | Когда |
| ------- | ----- |
| `glass-card` | Все варианты `Card` кроме `ghost` |
| `glass-inset` | Вложенные панели в карточке |
| `glass-overlay` | Modal / popover / menu |
| `glass-panel` | Filter bar, toolbar-панели |
| `glass-section` | Opt-in оболочка `SurfaceSection` (`variant="default"` / `"subtle"`) |

**Правила:** не дублировать `backdrop-blur` в модулях — только utilities. `Card variant="ghost"` — без glass. `SurfaceSection` по умолчанию — **layout-only** (`variant="none"`): только grid/flex/gap, без glass/border/padding; визуал у `*Card` / `DetailPanelCard`. Opt-in shell — явно `variant="default"` или `"subtle"`.

**Доступность:** `@media (prefers-reduced-transparency: reduce)` и `@supports not (backdrop-filter)` — непрозрачный fallback на `var(--card)` / `var(--popover)`. Вторичный текст на overlay — `--muted-foreground` (light L≈0.37, dark L≈0.80); не ослаблять непрозрачность `--glass-overlay-bg` без проверки контраста на модалах.

Glass читается на **surface-0 с ambient-градиентом**, не на плоском непрозрачном `bg-background` в main-области.

### Page canvas

Лёгкий цветной фон, чтобы `backdrop-filter` у карточек был заметен:

| Token | Роль |
| ----- | ---- |
| `--gradient-page-ambient` | Радиальные пятна primary / accent / chart-2 |
| `--gradient-surface-subtle` | Линейный слой поверх base |
| `--gradient-page-soft` | Плавный диагональный + radial wash (без сетки) |

- Слои на `body`: page-soft → ambient → surface-subtle → `background-color`.
- [`SidebarInset`](../web/src/components/ui/sidebar.tsx): **`bg-transparent`**, чтобы canvas `body` просвечивал в main (раньше opaque `bg-background` гасил эффект).
- Utility `page-canvas` — для fullscreen-экранов без sidebar (при необходимости).
- `prefers-reduced-transparency: reduce` — только плоский `var(--background)`, градиенты отключены.

## Elevation

| Utility | Использование |
| ------- | ------------- |
| `shadow-elevation-1` | Dropdown, мелкие панели |
| `shadow-elevation-2` | Панели вне карточек |
| `shadow-elevation-3` | Sticky panels |
| `shadow-elevation-4` | Dialog, sheet |

Объём карточек — не эти утилиты. `default` / `compact` / `elevated` (`GridTileCard`, `ListRowCard`, `DetailPanelCard`) используют `card-3d`. Стек один и тот же в покое и под курсором, без `translate` / `scale`:

- лицо — `--card-volume-face`: светлая шапка сверху, тень плоскости снизу
- кант — inset в `--card-volume-shadow`: светлая верхняя кромка, тёмная нижняя, мягкая толщина вдоль низа
- тень — контакт, форма, воздух в том же токене

`elevated` добавляет `card-volume-raised`: тот же свет и кант, глубже воздух (`--card-volume-shadow-raised`). `ghost` / `inset` и `shadow-none` без объёма. `prefers-reduced-transparency` и отсутствие `backdrop-filter` оставляют лицо и тень, фон карточки становится `var(--card)`.

## Typography

- **UI:** `font-sans` (Inter)
- **Display (hero / marketing):** `font-display` (Merriweather) — только landing/auth hero, не карточки
- **Источник правды:** [`web/src/lib/typography.ts`](../web/src/lib/typography.ts) — semantic tokens + icon sizes
- **Импорт:** `import { typography, iconSize } from "@/lib/typography"`

### Semantic tokens

| Token | Классы | Когда |
| ----- | ------ | ----- |
| `pageTitle` | `text-lg font-semibold` | Sidebar header, `PageHeader`, заголовок профиля в detail |
| `pageDescription` | `text-sm muted` | Подзаголовок страницы |
| `sectionTitle` | `text-base font-semibold` | Заголовок chart-секции, `CardTitle` в section |
| `sectionLabel` | `text-xs uppercase semibold muted` | Метки колонок в detail (Склад, Sharik.ua) |
| `gridTitle` | `text-sm font-semibold` | Primary в `GridTileCard` |
| `gridSubtitle` | `text-xs muted` | Meta/footer grid-карточки |
| `listTitleCompact` | `text-sm font-semibold truncate` | Konk/Prod/Del/Zone list-row |
| `listSubtitle` | `text-xs muted truncate` | Вторичная строка compact list |
| `listTitleEmphasized` | `text-base font-semibold` | Asks, pulls — акцентный list-row |
| `listSubtitleEmphasized` | `text-sm muted` | Описание в emphasized list |
| `detailTitle` | `text-base font-semibold` | Заголовок `DetailPanelCard` / `CardTitle` default |
| `detailSubtitle` | `text-sm muted` | Подпись, meta в detail |
| `body` | `text-sm` | Обычный текст, footer meta |
| `caption` | `text-xs muted` | Даты, badges, meta конкурента в карточках |
| `label` / `value` | xs / sm medium | `SummaryField` |
| `metric` | `text-lg font-semibold` | Chart KPI / summary stats на detail (остатки, продажи) |
| `metricHero` | `text-2xl font-semibold tabular-nums` | Hero KPI дашборда товарної групи |
| `formLabel` | `text-sm font-medium` | `Label`, подписи полей в формах и excel-dialog |
| `formHint` | `text-xs muted` | `FormDescription`, helper-текст, preview labels |
| `formError` | `text-destructive text-sm font-medium` | `FormMessage`, inline-ошибки полей (**только sm**, без xs) |

### Forms & dialogs

| Элемент | Token |
| ------- | ----- |
| `DialogTitle` | `pageTitle` |
| `DialogDescription` / confirm body | `pageDescription` |
| `Label` default | `formLabel` |
| `FormDescription` | `formHint` |
| `FormMessage` | `formError` |
| Excel-dialog field header | `formLabel` |


| Pattern | Title | Subtitle / meta | Avatar |
| ------- | ----- | ----------------- | ------ |
| **GridTileCard** | `gridTitle` | `gridSubtitle` | `iconSize.avatarGrid` (`size-14`) |
| **CatalogGridCard** | `gridTitle` | футер: иконка + `gridSubtitle` | full-width `aspect-square` media |
| **ListRowCard compact** | `CardTitle size="sm"` + `listTitleCompact` | `listSubtitle` | `iconSize.avatarList` (`size-12`) |
| **ListRowCard emphasized** | `listTitleEmphasized` | `listSubtitleEmphasized` | — |
| **DetailPanelCard** | `CardTitle` / `detailTitle` | `detailSubtitle`, `SummaryField` | по контексту |

### Icon sizes (`iconSize`)

| Token | Tailwind | Когда |
| ----- | -------- | ----- |
| `inline` | `size-3.5` | Meta-иконки в карточках (sector, barcode) |
| `ui` | `size-4` | Shadcn UI default, calendar, dropdown |
| `avatarList` | `size-12` | Thumbnail compact list-row |
| `avatarGrid` | `size-14` | Thumbnail compact grid-tile (не catalog) |

`CardTitle` ([`card.tsx`](../web/src/components/ui/card.tsx)): `size="default"` → `text-base`, `size="sm"` → `text-sm`, `size="lg"` → `text-lg`.

### Skeleton line heights

- compact title (`text-sm`): `Skeleton` → `h-4`
- emphasized / detail title (`text-base`): `h-5`
- caption (`text-xs`): `h-3`

### Исключения

- **Hero / auth landing:** `MainHero`, login — `font-display` + `text-3xl`…`text-5xl`
- **Chart KPI / summary stats:** токен `metric` (`text-lg font-semibold`); не смешивать с `value` / card typography
- **Hero KPI дашборда группы:** токен `metricHero` (`text-2xl font-semibold tabular-nums`)
- **Shadcn primitives:** не переписывать; `size-4` = UI icon default

## Spacing & layout

- Page: `Page` → `p-4 md:p-6 lg:p-8`, `max-w-7xl mx-auto`, `flex flex-col gap-6`
- Section: `PageSection` → `gap-4` / `gap-6`
- Grid lists: `grid gap-3` или `gap-4`
- **Запрет:** `space-x-*`, `space-y-*` → `flex gap-*` / `grid gap-*`

### `SurfaceSection` и grid

- **По умолчанию layout-only** (`none`): без glass, border, padding и glow — секция организует layout, не рисует «коробку».
- `className` (в т.ч. `grid`, `grid-cols-*`, `flex`, `gap-*`) применяется к **content-layer** (внутренний `z-10`) — дочерние карточки становятся grid-items.
- Визуальную оболочку включать явно: `variant="default"` | `"subtle"`; переопределение shell — `surfaceClassName`.
- Сетка карточек: `SurfaceSection` + `grid` или отдельный элемент (`<ul className="grid ...">` + `<li className="flex">` + `GridTileCard className="h-full w-full"`), как в `RowsGridView`. Контент, который иначе «висит», оборачивать в `DetailPanelCard` / pattern-карточки.
- Паллеты / poses в ряду: `grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`.

## Card patterns (`components/shared/cards/`)

| Pattern | Компонент | Когда |
| ------- | --------- | ----- |
| `grid-tile` | `GridTileCard` | Компактные сетки (variants, skugrs, grabo) |
| `catalog-grid` | `CatalogGridCard` | Каталожные сетки arts и SKU: фото сверху, title, футер иконка + значение |
| `list-row` | `ListRowCard` | Списки konks, asks, kasks |
| `detail-panel` | `DetailPanelCard` | Детали сущности |

Все pattern-карточки наследуют `glass-card` + `card-3d` из [`card.tsx`](../web/src/components/ui/card.tsx) (`default` / `compact`; `elevated` ещё `card-volume-raised`). Overlay-формы — `glass-overlay` в `dialog` / `sheet` / `popover`.

## Семантика кнопок

| Действие | `Button` variant |
| -------- | -------------- |
| Создать / сохранить (главное) | `default` |
| Подтвердить / готово | `success` |
| Редактировать | `edit` или `edit-soft` (icon) |
| Просмотр / экспорт / применить фильтр | `info` или `info-soft` |
| Предупреждение | `warning` |
| Удалить | `destructive` |
| Вторичное рядом с CTA | `secondary` |
| Отмена / назад | `outline` |
| Toolbar (свернуть, theme) | `ghost` |

**Правила:** минимум одна filled semantic CTA на экран с мутацией; в диалогах не две outline; icon-actions в списках — `*-soft`, не серый ghost.

**Preview → apply в диалоге:** `outline` (Скасувати) / `info` (Переглянути) / `default` или `edit`/`success` (Застосувати — запись). Не ставить `secondary` на «Переглянути»: secondary — мягкое вторичное рядом с CTA, не semantic preview.

## Градиенты

Только через CSS-переменные: `--gradient-page-soft`, `--gradient-page-ambient`, `--gradient-surface-subtle`, `--gradient-primary-glow`. В JSX — `color-mix(in oklch, var(--primary) X%, transparent)`.

## Lint / review gate

В `web/src` не допускаются: `ring-gray-*`, `bg-gray-*`, `text-gray-*`, `bg-white` (кроме явного комментария-исключения).

## Anti-patterns (инвентаризация)

Hardcoded gray/white — **устранены** (2025-05). При добавлении UI сверяться с lint gate выше.

`SurfaceSection` — layout-обёртка модульных списков/контейнеров (по умолчанию без фона). Импорт: `@/components/shared/layout`.

## Импорты

Абсолютные пути от `src`: `@/components/...`, `@/modules/...`.
