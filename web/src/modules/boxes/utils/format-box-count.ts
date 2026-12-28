const BOX_COUNT_FORMAT = new Intl.NumberFormat("uk-UA");

export function formatBoxCount(value: number): string {
  return BOX_COUNT_FORMAT.format(value);
}

export function formatBoxQuant(value: number): string {
  return BOX_COUNT_FORMAT.format(value);
}
