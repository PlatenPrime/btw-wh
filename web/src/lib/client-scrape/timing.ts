/** Цільовий цикл однієї сторінки: середнє ~3.6 с → ~1000 сторінок/год на konk. */
export const CLIENT_SCRAPE_CYCLE_MS = { min: 3_200, max: 4_000 } as const;
export const CLIENT_SCRAPE_PAGES_PER_HOUR = 1_000;
export const CLIENT_SCRAPE_RATE_LIMIT_PAUSE_MS = {
  min: 15 * 60 * 1_000,
  max: 30 * 60 * 1_000,
} as const;
export const CLIENT_SCRAPE_LISTING_RETRY_MS = {
  min: 3_000,
  max: 6_000,
} as const;
export const CLIENT_SCRAPE_CAPTCHA_POLL_MS = 4_000;

export function jitterMs(minMs: number, maxMs: number): number {
  if (!Number.isFinite(minMs) || !Number.isFinite(maxMs) || maxMs <= minMs) {
    return Math.max(0, minMs || 0);
  }
  return minMs + Math.floor(Math.random() * (maxMs - minMs + 1));
}

export function delayMs(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export async function delayWhile(
  ms: number,
  shouldStop: () => boolean,
): Promise<void> {
  const end = Date.now() + Math.max(0, ms);
  while (Date.now() < end) {
    if (shouldStop()) return;
    await delayMs(Math.min(250, end - Date.now()));
  }
}

export async function waitAdaptiveCycle(
  startedAt: number,
  shouldStop: () => boolean,
): Promise<void> {
  const cycleMs = jitterMs(
    CLIENT_SCRAPE_CYCLE_MS.min,
    CLIENT_SCRAPE_CYCLE_MS.max,
  );
  const remain = cycleMs - (Date.now() - startedAt);
  if (remain > 0) {
    await delayWhile(remain, shouldStop);
  }
}
