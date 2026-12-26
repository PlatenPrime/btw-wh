export const CLIENT_SCRAPE_RATE_LIMIT_PAUSE_MS = 10 * 60 * 1_000;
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
