import { CLIENT_SCRAPE_PAGES_PER_HOUR } from "@/lib/client-scrape/timing";
import type { SkuSliceRotationMetaDto } from "@/modules/sku-analytics/api/types";
import { format, isValid, parseISO } from "date-fns";
import { uk } from "date-fns/locale";

export const CLIENT_SCRAPE_NUMBER = new Intl.NumberFormat("uk-UA");

export function formatClientScrapeDate(value?: string): string | null {
  if (!value) return null;
  const parsed = parseISO(value);
  if (!isValid(parsed)) return null;
  return format(parsed, "d MMM yyyy", { locale: uk });
}

export function formatClientScrapeRotation(
  rotation?: SkuSliceRotationMetaDto | null,
): string | null {
  if (!rotation) return null;
  return `ротація ${rotation.dayIndex + 1}/${rotation.cycleDays}`;
}

const ETA_FALLBACK_PAGES_PER_HOUR = CLIENT_SCRAPE_PAGES_PER_HOUR;
const ETA_MIN_PROCESSED = 3;
const ETA_MIN_WORK_MS = 8_000;

export function resolveClientScrapePagesPerHour(
  processed: number,
  workMs: number,
): number {
  if (processed < ETA_MIN_PROCESSED || workMs < ETA_MIN_WORK_MS) {
    return ETA_FALLBACK_PAGES_PER_HOUR;
  }
  const pagesPerHour = (processed / workMs) * 3_600_000;
  if (!Number.isFinite(pagesPerHour) || pagesPerHour <= 0) {
    return ETA_FALLBACK_PAGES_PER_HOUR;
  }
  return pagesPerHour;
}

export function formatClientScrapeEta(
  remaining: number,
  processed = 0,
  workMs = 0,
): string {
  if (remaining <= 0) return "0 хв";
  const hours = remaining / resolveClientScrapePagesPerHour(processed, workMs);
  if (hours < 1) {
    return `${Math.max(1, Math.round(hours * 60))} хв`;
  }
  return `${hours.toLocaleString("uk-UA", {
    maximumFractionDigits: 1,
    minimumFractionDigits: hours >= 10 ? 0 : 1,
  })} год`;
}

export function formatPauseRemaining(
  pauseUntil: number | null,
  now: number,
): string | null {
  if (pauseUntil == null) return null;
  const ms = pauseUntil - now;
  if (ms <= 0) return "0 с";
  const totalSec = Math.ceil(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  if (min <= 0) return `${sec} с`;
  return `${min} хв ${sec} с`;
}
