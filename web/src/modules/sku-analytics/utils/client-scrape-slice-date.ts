const SLICE_TIMEZONE = "Europe/Kiev";
const SLICE_OPEN_HOUR = 20;

const kyivCalendarPartsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: SLICE_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const kyivHourFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: SLICE_TIMEZONE,
  hour: "numeric",
  hourCycle: "h23",
});

function formatKyivYmd(d: Date): string {
  const parts = kyivCalendarPartsFormatter.formatToParts(d);
  const y = parts.find((part) => part.type === "year")?.value;
  const m = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  if (!y || !m || !day) {
    throw new Error(
      "client-scrape-slice-date: could not read Kyiv calendar date",
    );
  }
  return `${y}-${m}-${day}`;
}

function kyivHour(d: Date): number {
  const hourPart = kyivHourFormatter
    .formatToParts(d)
    .find((part) => part.type === "hour");
  const hour = Number(hourPart?.value);
  if (!Number.isFinite(hour) || hour < 0 || hour > 23) {
    throw new Error("client-scrape-slice-date: could not read Kyiv hour");
  }
  return hour;
}

function shiftYmd(ymd: string, deltaDays: number): string {
  const [yStr, mStr, dStr] = ymd.split("-");
  const shifted = new Date(
    Date.UTC(Number(yStr), Number(mStr) - 1, Number(dStr) + deltaDays),
  );
  const yy = shifted.getUTCFullYear();
  const mm = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(shifted.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

export function toOpenKyivSliceYmd(now: Date = new Date()): string {
  const today = formatKyivYmd(now);
  return kyivHour(now) >= SLICE_OPEN_HOUR ? shiftYmd(today, 1) : today;
}

export function toPreviousOpenKyivSliceYmd(now: Date = new Date()): string {
  return shiftYmd(toOpenKyivSliceYmd(now), -1);
}

export function previousSliceYmdFromOpenDate(openDate: string): string {
  return shiftYmd(openDate.slice(0, 10), -1);
}

export function sliceDateToYmd(value?: string | null): string | null {
  if (!value) return null;
  return value.slice(0, 10);
}
