import { typography } from "@/lib/typography";
import { cn } from "@/lib/utils";

interface BoxChipListProps {
  items: string[];
  emptyLabel: string;
  className?: string;
}

export function BoxChipList({
  items,
  emptyLabel,
  className,
}: BoxChipListProps) {
  if (items.length === 0) {
    return <p className={typography.detailSubtitle}>{emptyLabel}</p>;
  }

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {items.map((item, index) => (
        <span
          key={`${item}-${index}`}
          className={cn(
            typography.value,
            "border-border bg-muted inline-flex items-center rounded-md border px-2.5 py-1 font-mono tabular-nums",
          )}
        >
          {item}
        </span>
      ))}
    </div>
  );
}
