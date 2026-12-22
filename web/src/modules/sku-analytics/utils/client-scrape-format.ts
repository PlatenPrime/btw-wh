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

export function formatPauseRemaining(pauseUntil: number | null, now: number): string | null {
  if (pauseUntil == null) return null;
  const ms = pauseUntil - now;
  if (ms <= 0) return "0 с";
  const totalSec = Math.ceil(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  if (min <= 0) return `${sec} с`;
  return `${min} хв ${sec} с`;
}
