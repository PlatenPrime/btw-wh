import { DialogActions } from "@/components/shared/dialogs/dialog-actions/DialogActions";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  CHART_DATE_RANGE_PRESETS,
  formatChartDateRangeLabel,
  getChartDateRangeForLastDays,
  matchChartDateRangePreset,
  parseChartDate,
  type ChartDateRangePreset,
} from "@/lib/chart-date-range";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useState } from "react";
import type { DateRange } from "react-day-picker";

export interface ChartDateRangeToolbarProps {
  dateFrom: string;
  dateTo: string;
  onDateRangeChange: (from: string, to: string) => void;
  /** Унікальні id для кнопки/лейбла, якщо на сторінці кілька тулбарів */
  idPrefix?: string;
  layout?: "toolbar" | "inline";
}

const PRESET_LABELS: Record<ChartDateRangePreset, string> = {
  7: "7 днів",
  14: "14 днів",
  30: "30 днів",
};

export function ChartDateRangeToolbar({
  dateFrom,
  dateTo,
  onDateRangeChange,
  idPrefix = "chart-date-range",
  layout = "toolbar",
}: ChartDateRangeToolbarProps) {
  const triggerId = `${idPrefix}-open`;
  const isInline = layout === "inline";
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [pendingRange, setPendingRange] = useState<DateRange | undefined>(
    undefined,
  );

  const handleDialogOpenChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (open && dateFrom && dateTo) {
      setPendingRange({
        from: parseChartDate(dateFrom),
        to: parseChartDate(dateTo),
      });
    }
    if (!open) {
      setPendingRange(undefined);
    }
  };

  const isRangeComplete = !!pendingRange?.from && !!pendingRange?.to;

  const handleConfirm = () => {
    if (!pendingRange?.from || !pendingRange?.to) return;
    let from = pendingRange.from;
    let to = pendingRange.to;
    if (from > to) {
      [from, to] = [to, from];
    }
    onDateRangeChange(format(from, "yyyy-MM-dd"), format(to, "yyyy-MM-dd"));
    setIsDialogOpen(false);
    setPendingRange(undefined);
  };

  const handlePresetClick = (preset: ChartDateRangePreset) => {
    const range = getChartDateRangeForLastDays(preset);
    onDateRangeChange(range.dateFrom, range.dateTo);
  };

  const dateLabel =
    dateFrom && dateTo
      ? formatChartDateRangeLabel(dateFrom, dateTo)
      : "Оберіть період";

  const activePreset =
    dateFrom && dateTo ? matchChartDateRangePreset(dateFrom, dateTo) : null;

  const triggerButton = (
    <Button
      id={triggerId}
      type="button"
      variant={isInline ? "outline" : "info-soft"}
      className={cn(
        "min-w-[220px] justify-start font-normal",
        isInline && "text-left",
      )}
      onClick={() => setIsDialogOpen(true)}
    >
      <span className="flex items-center gap-2">
        <CalendarIcon className="size-4 shrink-0" aria-hidden />
        {dateLabel}
      </span>
    </Button>
  );

  const dateDialog = (
    <Dialog open={isDialogOpen} onOpenChange={handleDialogOpenChange}>
      <DialogContent className="sm:max-w-fit">
        <DialogHeader>
          <DialogTitle>Оберіть період</DialogTitle>
        </DialogHeader>
        <div className="flex justify-center">
          <Calendar
            mode="range"
            selected={pendingRange}
            onSelect={setPendingRange}
            disabled={(date) => date > new Date()}
            numberOfMonths={2}
          />
        </div>
        <DialogActions
          className="w-full"
          onCancel={() => setIsDialogOpen(false)}
          onSubmit={handleConfirm}
          cancelText="Скасувати"
          submitText="Обрати"
          isDisabled={!isRangeComplete}
          variant={isInline ? "default" : "success"}
        />
      </DialogContent>
    </Dialog>
  );

  if (isInline) {
    return (
      <>
        {triggerButton}
        {dateDialog}
      </>
    );
  }

  return (
    <div className="border-border/60 bg-surface-1/90 shadow-elevation-1 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-2">
      <div className="flex flex-wrap items-center gap-2">
        {CHART_DATE_RANGE_PRESETS.map((preset) => {
          const isActive = activePreset === preset;
          return (
            <Button
              key={preset}
              type="button"
              size="sm"
              variant={isActive ? "info" : "outline"}
              aria-pressed={isActive}
              onClick={() => handlePresetClick(preset)}
            >
              {PRESET_LABELS[preset]}
            </Button>
          );
        })}
      </div>
      {triggerButton}
      {dateDialog}
    </div>
  );
}
