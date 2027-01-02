import { differenceInCalendarDays, format, parseISO, subDays } from "date-fns";

export type ChartDateRange = {
  dateFrom: string;
  dateTo: string;
};

export const CHART_DATE_RANGE_PRESETS = [7, 14, 30] as const;

export type ChartDateRangePreset = (typeof CHART_DATE_RANGE_PRESETS)[number];

export function parseChartDate(value: string): Date {
  return parseISO(value);
}

export function formatChartDateRangeLabel(
  dateFrom: string,
  dateTo: string,
): string {
  return `${format(parseChartDate(dateFrom), "dd.MM.yyyy")} — ${format(parseChartDate(dateTo), "dd.MM.yyyy")}`;
}

export function getChartDateRangeForLastDays(dayCount: number): ChartDateRange {
  const today = new Date();
  const from = subDays(today, dayCount - 1);
  return {
    dateFrom: format(from, "yyyy-MM-dd"),
    dateTo: format(today, "yyyy-MM-dd"),
  };
}

export function normalizeChartDateRangeOrder(
  from: string,
  to: string,
): ChartDateRange {
  if (from > to) {
    return { dateFrom: to, dateTo: from };
  }
  return { dateFrom: from, dateTo: to };
}

export function getChartDateRangeDayCount(
  dateFrom: string,
  dateTo: string,
): number {
  return (
    differenceInCalendarDays(parseChartDate(dateTo), parseChartDate(dateFrom)) +
    1
  );
}

export function getPreviousChartDateRange(
  dateFrom: string,
  dateTo: string,
): ChartDateRange {
  const dayCount = Math.max(getChartDateRangeDayCount(dateFrom, dateTo), 1);
  const previousTo = subDays(parseChartDate(dateFrom), 1);
  const previousFrom = subDays(previousTo, dayCount - 1);
  return {
    dateFrom: format(previousFrom, "yyyy-MM-dd"),
    dateTo: format(previousTo, "yyyy-MM-dd"),
  };
}

export function matchChartDateRangePreset(
  dateFrom: string,
  dateTo: string,
): ChartDateRangePreset | null {
  for (const preset of CHART_DATE_RANGE_PRESETS) {
    const range = getChartDateRangeForLastDays(preset);
    if (range.dateFrom === dateFrom && range.dateTo === dateTo) {
      return preset;
    }
  }
  return null;
}
