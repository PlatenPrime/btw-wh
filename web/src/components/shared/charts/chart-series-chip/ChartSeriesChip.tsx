import { cn } from "@/lib/utils";
import type { CSSProperties, ReactNode } from "react";

interface ChartSeriesChipProps {
  pressed: boolean;
  onPressedChange: (pressed: boolean) => void;
  color: string;
  children: ReactNode;
}

export function ChartSeriesChip({
  pressed,
  onPressedChange,
  color,
  children,
}: ChartSeriesChipProps) {
  const pressedStyle: CSSProperties | undefined = pressed
    ? {
        backgroundColor: color,
        borderColor: color,
        color: "var(--primary-foreground)",
      }
    : undefined;

  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={() => onPressedChange(!pressed)}
      className={cn(
        "inline-flex h-8 items-center gap-2 rounded-lg border px-2.5 text-sm font-medium transition-colors",
        "focus-visible:ring-ring/50 focus-visible:ring-[3px] focus-visible:outline-none",
        pressed
          ? "shadow-xs"
          : "border-border/70 text-muted-foreground hover:bg-accent hover:text-accent-foreground bg-transparent",
      )}
      style={pressedStyle}
    >
      <span
        aria-hidden
        className={cn(
          "size-2.5 shrink-0 rounded-full",
          pressed ? "ring-primary-foreground/70 ring-2" : "opacity-35",
        )}
        style={{
          backgroundColor: pressed ? "var(--primary-foreground)" : color,
        }}
      />
      {children}
    </button>
  );
}
