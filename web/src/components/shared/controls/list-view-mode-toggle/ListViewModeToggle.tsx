import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ListViewMode } from "@/types/list-view-mode";
import { LayoutGrid, Table } from "lucide-react";

interface ListViewModeToggleProps {
  value: ListViewMode;
  onChange: (mode: ListViewMode) => void;
}

export function ListViewModeToggle({
  value,
  onChange,
}: ListViewModeToggleProps) {
  return (
    <div
      className="border-border bg-background flex items-center rounded-lg border p-0.5"
      role="group"
      aria-label="Формат списку"
    >
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Сітка"
        aria-pressed={value === "grid"}
        className={cn(value === "grid" && "bg-accent text-accent-foreground")}
        onClick={() => onChange("grid")}
      >
        <LayoutGrid />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Таблиця"
        aria-pressed={value === "table"}
        className={cn(value === "table" && "bg-accent text-accent-foreground")}
        onClick={() => onChange("table")}
      >
        <Table />
      </Button>
    </div>
  );
}
