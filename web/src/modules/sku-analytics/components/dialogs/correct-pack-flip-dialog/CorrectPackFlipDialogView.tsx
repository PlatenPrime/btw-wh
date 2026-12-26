import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { typography } from "@/lib/typography";
import { cn } from "@/lib/utils";
import type {
  PackFlipDayAction,
  PackFlipPreviewPayload,
} from "@/modules/sku-analytics/api/types";
import { CorrectPackFlipDialogSkeleton } from "@/modules/sku-analytics/components/dialogs/correct-pack-flip-dialog/CorrectPackFlipDialogSkeleton";
import {
  formatPackFlipDate,
  formatPackFlipDateRange,
} from "@/modules/sku-analytics/utils/format-pack-flip-date";

interface CorrectPackFlipDialogViewProps {
  skuTitle: string;
  preview: PackFlipPreviewPayload | null;
  selectedAnchorDates: string[];
  isLoading: boolean;
  isPreviewing: boolean;
  isApplying: boolean;
  errorMessage: string | null;
  onToggleAnchor: (date: string) => void;
  onPreview: () => void;
  onApply: () => void;
  onCancel: () => void;
}

const ACTION_LABEL: Record<PackFlipDayAction, string> = {
  keep: "Без змін",
  rescale: "Перерахунок",
  anchor: "Якір",
  skip: "Пропуск",
};

const ACTION_BADGE: Record<
  PackFlipDayAction,
  "outline" | "warning" | "info" | "secondary"
> = {
  keep: "outline",
  rescale: "warning",
  anchor: "info",
  skip: "secondary",
};

const numberFormat = new Intl.NumberFormat("uk-UA", {
  maximumFractionDigits: 2,
});

function formatPoint(point: { stock: number; price: number } | null): string {
  if (!point) return "—";
  return `${numberFormat.format(point.stock)} / ${numberFormat.format(point.price)}`;
}

export function CorrectPackFlipDialogView({
  skuTitle,
  preview,
  selectedAnchorDates,
  isLoading,
  isPreviewing,
  isApplying,
  errorMessage,
  onToggleAnchor,
  onPreview,
  onApply,
  onCancel,
}: CorrectPackFlipDialogViewProps) {
  const selected = new Set(selectedAnchorDates);
  const rescaleCount =
    preview?.days.filter((day) => day.action === "rescale").length ?? 0;
  const isBusy = isLoading || isPreviewing || isApplying;
  const canApply =
    Boolean(preview) &&
    selectedAnchorDates.length > 0 &&
    rescaleCount > 0 &&
    !isBusy;

  return (
    <DialogContent className="sm:max-w-[720px]">
      <DialogHeader>
        <DialogTitle>Виправити скачок фасовки</DialogTitle>
        <DialogDescription>Товар: {skuTitle}</DialogDescription>
      </DialogHeader>

      <div className="grid gap-4">
        <p className={typography.pageDescription}>
          Підтвердіть якірні дні з нормальним масштабом. Сервер перерахує плато:
          залишок × k, ціна / k. Якорі і дні без даних не переписуються.
        </p>

        {errorMessage ? (
          <p className={typography.formError}>{errorMessage}</p>
        ) : null}

        {isLoading && !preview ? <CorrectPackFlipDialogSkeleton /> : null}

        {preview ? (
          <div className="grid gap-3">
            <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
              <span>Конкурент: {preview.konkName}</span>
              <span>Якорів: {selectedAnchorDates.length}</span>
              <span>До запису: {rescaleCount}</span>
            </div>

            {preview.segments.length > 0 ? (
              <ul className="grid gap-1">
                {preview.segments.map((segment) => (
                  <li
                    key={`${segment.kind}-${segment.dateFrom}-${segment.dateTo}`}
                    className="text-sm"
                  >
                    {segment.kind === "ambiguous" ? "Дивне" : "Кратне"} плато{" "}
                    {formatPackFlipDateRange(segment.dateFrom, segment.dateTo)}{" "}
                    · ×{numberFormat.format(segment.factor)}
                  </li>
                ))}
              </ul>
            ) : (
              <p className={typography.pageDescription}>
                Сегментів для корекції немає.
              </p>
            )}

            <div className="max-h-72 overflow-auto rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[1%] text-center">Якір</TableHead>
                    <TableHead>Дата</TableHead>
                    <TableHead className="text-right">Було</TableHead>
                    <TableHead className="text-right">Стане</TableHead>
                    <TableHead>Дія</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {preview.days.map((day) => {
                    const canToggle =
                      day.from !== null && day.action !== "skip";
                    return (
                      <TableRow
                        key={day.date}
                        className={cn(!day.inWindow && "text-muted-foreground")}
                      >
                        <TableCell className="text-center">
                          <Checkbox
                            checked={selected.has(day.date)}
                            disabled={!canToggle || isBusy}
                            onCheckedChange={() => onToggleAnchor(day.date)}
                            aria-label={`Якір ${formatPackFlipDate(day.date)}`}
                          />
                        </TableCell>
                        <TableCell className="whitespace-nowrap tabular-nums">
                          {formatPackFlipDate(day.date)}
                        </TableCell>
                        <TableCell className="text-right whitespace-nowrap tabular-nums">
                          {formatPoint(day.from)}
                        </TableCell>
                        <TableCell className="text-right whitespace-nowrap tabular-nums">
                          {formatPoint(day.to)}
                        </TableCell>
                        <TableCell>
                          <Badge variant={ACTION_BADGE[day.action]}>
                            {ACTION_LABEL[day.action]}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        ) : null}
      </div>

      <DialogFooter className="flex flex-wrap gap-2 sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isApplying}
        >
          Скасувати
        </Button>
        <Button
          type="button"
          variant="info"
          onClick={onPreview}
          disabled={isBusy}
        >
          {isPreviewing ? "Перегляд..." : "Переглянути"}
        </Button>
        <Button
          type="button"
          variant="success"
          onClick={onApply}
          disabled={!canApply}
        >
          {isApplying ? "Застосування..." : "Застосувати"}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
