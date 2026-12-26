/** UTC YYYY-MM-DD (або ISO) → dd.MM.yyyy. */
export function formatPackFlipDate(value: string): string {
  const [year, month, day] = value.slice(0, 10).split("-");
  if (!year || !month || !day) return value.slice(0, 10);
  return `${day}.${month}.${year}`;
}

export function formatPackFlipDateRange(from: string, to: string): string {
  if (!from && !to) return "—";
  if (!to || from === to) return formatPackFlipDate(from || to);
  return `${formatPackFlipDate(from)} — ${formatPackFlipDate(to)}`;
}
