const AXIS_NUMBER_FORMAT = new Intl.NumberFormat("uk-UA", {
  maximumFractionDigits: 2,
});

const METRIC_INTEGER_FORMAT = new Intl.NumberFormat("uk-UA", {
  maximumFractionDigits: 0,
});

const METRIC_DECIMAL_FORMAT = new Intl.NumberFormat("uk-UA", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const DELTA_PERCENT_FORMAT = new Intl.NumberFormat("uk-UA", {
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
});

const DELTA_ABSOLUTE_FORMAT = new Intl.NumberFormat("uk-UA", {
  maximumFractionDigits: 2,
  signDisplay: "exceptZero",
});

export function formatChartAxisNumber(value: number): string {
  if (!Number.isFinite(value)) return "";
  return AXIS_NUMBER_FORMAT.format(value);
}

export function formatChartMetric(
  value: number,
  fraction: "auto" | "integer" | "decimal" = "auto",
): string {
  if (
    fraction === "integer" ||
    (fraction === "auto" && Number.isInteger(value))
  ) {
    return METRIC_INTEGER_FORMAT.format(value);
  }
  return METRIC_DECIMAL_FORMAT.format(value);
}

export function formatChartDeltaPercent(
  current: number,
  previous: number,
): string | null {
  if (
    !Number.isFinite(current) ||
    !Number.isFinite(previous) ||
    previous === 0
  ) {
    return null;
  }
  const percent = ((current - previous) / Math.abs(previous)) * 100;
  return `${DELTA_PERCENT_FORMAT.format(percent)}%`;
}

export function formatChartDeltaAbsolute(
  current: number,
  previous: number,
): string {
  return DELTA_ABSOLUTE_FORMAT.format(current - previous);
}

export function getPaddedChartDomain(
  values: readonly number[],
  padRatio = 0.08,
): [number, number] {
  if (values.length === 0) return [0, 1];

  let min = values[0] ?? 0;
  let max = values[0] ?? 0;
  for (let i = 1; i < values.length; i += 1) {
    const value = values[i] ?? 0;
    if (value < min) min = value;
    if (value > max) max = value;
  }

  if (min === max) {
    const pad = Math.max(Math.abs(min) * padRatio, 1);
    return [min - pad, max + pad];
  }

  const pad = (max - min) * padRatio;
  return [min - pad, max + pad];
}

function getNiceStep(roughStep: number): number {
  if (!Number.isFinite(roughStep) || roughStep <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const residual = roughStep / magnitude;
  const niceResidual =
    residual <= 1 ? 1 : residual <= 2 ? 2 : residual <= 5 ? 5 : 10;
  return niceResidual * magnitude;
}

export function getNiceChartDomain(
  values: readonly number[],
  padRatio = 0.08,
): [number, number] {
  const [rawMin, rawMax] = getPaddedChartDomain(values, padRatio);
  const min = Math.max(0, rawMin);
  const span = Math.max(rawMax - min, 1);
  const step = getNiceStep(span / 4);
  const niceMin = Math.max(0, Math.floor(min / step) * step);
  const niceMax = Math.ceil(rawMax / step) * step;
  return [niceMin, niceMax === niceMin ? niceMin + step : niceMax];
}

export function readChartCssColor(token: string, fallback: string): string {
  if (typeof document === "undefined") return fallback;
  return (
    getComputedStyle(document.documentElement).getPropertyValue(token).trim() ||
    fallback
  );
}
