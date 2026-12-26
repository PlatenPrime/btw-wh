import { DialogActions } from "@/components/shared/dialogs";
import { EntityLabel } from "@/components/shared/entities/entity-label";
import { Calendar } from "@/components/ui/calendar";
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { typography } from "@/lib/typography";
import type { KonkDto } from "@/modules/konks/api/types";
import { SKUS_EXCEL_ALL_KONKS_VALUE } from "@/modules/skus/components/dialogs/skus-excel-konk-scope";
import type { DateRange } from "react-day-picker";

interface RunSkuInvalidCheckDialogViewProps {
  dateRange: DateRange | undefined;
  onDateRangeChange: (range: DateRange | undefined) => void;
  konkName: string;
  onKonkNameChange: (value: string) => void;
  konks: KonkDto[];
  isRunning: boolean;
  onRun: () => void;
  onCancel: () => void;
}

export function RunSkuInvalidCheckDialogView({
  dateRange,
  onDateRangeChange,
  konkName,
  onKonkNameChange,
  konks,
  isRunning,
  onRun,
  onCancel,
}: RunSkuInvalidCheckDialogViewProps) {
  const from = dateRange?.from;
  const to = dateRange?.to;
  const isRangeValid = from !== undefined && to !== undefined && from <= to;
  const isKonkOk = Boolean(konkName);

  return (
    <DialogContent className="sm:max-w-[480px]">
      <DialogHeader>
        <DialogTitle>Перевірка невалідних товарів</DialogTitle>
        <DialogDescription>
          Спочатку закриваються внутрішні дірки зрізів за період, потім
          перераховується прапорець невалідності. Хвости без якоря не
          заповнюються — товар може лишитися невалідним.
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-4">
        <p className={typography.pageDescription}>
          Після запуску вікно закриється одразу — робота йде у фоні. Результат
          прийде сповіщенням.
        </p>

        <div className="grid gap-2">
          <Label htmlFor="sku-invalid-check-konk">Конкурент</Label>
          <Select
            value={konkName || SKUS_EXCEL_ALL_KONKS_VALUE}
            onValueChange={onKonkNameChange}
            disabled={isRunning}
          >
            <SelectTrigger
              id="sku-invalid-check-konk"
              aria-label="Конкурент"
              className="w-full"
            >
              <SelectValue placeholder="Усі конкуренти" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={SKUS_EXCEL_ALL_KONKS_VALUE}>
                Усі конкуренти
              </SelectItem>
              {konks.map((k) => (
                <SelectItem key={k._id} value={k.name}>
                  <EntityLabel
                    imageUrl={k.imageUrl}
                    title={k.title}
                    fallbackLabel={k.name}
                    imageSize="xs"
                  />
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex justify-center">
          <Calendar
            mode="range"
            selected={dateRange}
            onSelect={onDateRangeChange}
            disabled={(date) => date > new Date() || isRunning}
            numberOfMonths={1}
          />
        </div>

        <DialogActions
          onCancel={onCancel}
          onSubmit={onRun}
          isSubmitting={isRunning}
          isDisabled={!isRangeValid || !isKonkOk}
          submitText="Запустити перевірку"
          submitLoadingText="Запуск..."
          variant="default"
          className="justify-end"
        />
      </div>
    </DialogContent>
  );
}
