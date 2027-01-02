interface ChartTooltipMetricProps {
  label: string;
  value: string;
  color?: string;
}

export function ChartTooltipMetric({
  label,
  value,
  color,
}: ChartTooltipMetricProps) {
  return (
    <div className="flex w-full items-center justify-between gap-3 leading-none">
      <span className="flex items-center gap-1.5">
        {color ? (
          <span
            aria-hidden
            className="size-2 shrink-0 rounded-[2px]"
            style={{ backgroundColor: color }}
          />
        ) : null}
        <span className="text-muted-foreground">{label}</span>
      </span>
      <span className="text-foreground font-mono font-medium tabular-nums">
        {value}
      </span>
    </div>
  );
}
