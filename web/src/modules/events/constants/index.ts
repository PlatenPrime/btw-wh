export const EVENT_DEPARTMENTS = [
  "arts",
  "asks",
  "auth",
  "blocks",
  "boxes",
  "btrade-slices",
  "constants",
  "defs",
  "dels",
  "kasks",
  "konks",
  "pallet-groups",
  "pallets",
  "poses",
  "prods",
  "rows",
  "segs",
  "sku-slices",
  "skugrs",
  "skus",
  "slices",
  "variants",
  "zones",
] as const;

export type EventDepartment = (typeof EVENT_DEPARTMENTS)[number];

export const EVENT_DEPARTMENT_LABELS: Record<EventDepartment, string> = {
  arts: "Артикули",
  asks: "Запити",
  auth: "Користувачі",
  blocks: "Блоки",
  boxes: "Коробки",
  "btrade-slices": "Зрізи Btrade",
  constants: "Константи",
  defs: "Дефіцити",
  dels: "Поставки",
  kasks: "Каса",
  konks: "Конкуренти",
  "pallet-groups": "Групи палет",
  pallets: "Палети",
  poses: "Позиції",
  prods: "Виробники",
  rows: "Ряди",
  segs: "Сегменти",
  "sku-slices": "Зрізи SKU",
  skugrs: "Товарні групи",
  skus: "Товари SKU",
  slices: "Зрізи",
  variants: "Варіанти",
  zones: "Зони",
};

export function getEventDepartmentLabel(department: string): string {
  if (department in EVENT_DEPARTMENT_LABELS) {
    return EVENT_DEPARTMENT_LABELS[department as EventDepartment];
  }
  return department;
}

export const EVENT_TYPES = ["create", "edit", "delete", "other"] as const;

export const EVENT_TYPE_LABELS: Record<(typeof EVENT_TYPES)[number], string> = {
  create: "Створення",
  edit: "Редагування",
  delete: "Видалення",
  other: "Інше",
};

export function getEventTypeLabel(type?: string): string {
  if (!type) return EVENT_TYPE_LABELS.other;
  if (type in EVENT_TYPE_LABELS) {
    return EVENT_TYPE_LABELS[type as (typeof EVENT_TYPES)[number]];
  }
  return type;
}

export const EVENTS_LIMIT_OPTIONS = [20, 50, 100] as const;

export const EVENTS_DEFAULT_LIMIT = 100;
