import { ChartDateRangeToolbar } from "@/components/shared/charts/chart-date-range-toolbar/ChartDateRangeToolbar";
import { KonkEntitySelect } from "@/components/shared/controls";
import { SurfaceSection } from "@/components/shared/layout";
import { SearchPanel } from "@/components/shared/search/search-panel/SearchPanel";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { KonkDto } from "@/modules/konks/api/types";
import type { PackFlipFindingKind } from "@/modules/sku-analytics/api/types";

export type PackFlipKindFilter = PackFlipFindingKind | "all";

export interface SkuPackFlipsControlsViewProps {
  konk: string;
  dateFrom: string;
  dateTo: string;
  konks: KonkDto[];
  isSubmitReady: boolean;
  isFetching: boolean;
  hasResults: boolean;
  kindFilter: PackFlipKindFilter;
  search: string;
  onKonkChange: (value: string) => void;
  onDateRangeChange: (from: string, to: string) => void;
  onSubmit: () => void;
  onKindFilterChange: (value: PackFlipKindFilter) => void;
  onSearchChange: (value: string) => void;
}

export function SkuPackFlipsControlsView({
  konk,
  dateFrom,
  dateTo,
  konks,
  isSubmitReady,
  isFetching,
  hasResults,
  kindFilter,
  search,
  onKonkChange,
  onDateRangeChange,
  onSubmit,
  onKindFilterChange,
  onSearchChange,
}: SkuPackFlipsControlsViewProps) {
  return (
    <SurfaceSection className="grid gap-3">
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <KonkEntitySelect
          value={konk}
          onValueChange={onKonkChange}
          konks={konks}
          className="min-w-[180px] sm:min-w-[220px]"
        />

        <ChartDateRangeToolbar
          layout="inline"
          idPrefix="sku-pack-flips-controls"
          dateFrom={dateFrom}
          dateTo={dateTo}
          onDateRangeChange={onDateRangeChange}
        />

        <Button
          type="button"
          variant="info"
          disabled={!isSubmitReady || isFetching}
          onClick={onSubmit}
        >
          {isFetching ? "Шукаю…" : "Знайти скачки"}
        </Button>
      </div>

      {hasResults ? (
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <Select
            value={kindFilter}
            onValueChange={(value) =>
              onKindFilterChange(value as PackFlipKindFilter)
            }
          >
            <SelectTrigger
              aria-label="Тип скачка"
              className="min-w-[160px] sm:min-w-[180px]"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Усі типи</SelectItem>
              <SelectItem value="inverse">Кратні стрибки</SelectItem>
              <SelectItem value="price-only">Стрибнула лише ціна</SelectItem>
              <SelectItem value="ambiguous">Дивні стрибки</SelectItem>
            </SelectContent>
          </Select>
          <div className="min-w-[200px] flex-1">
            <SearchPanel
              search={search}
              onSearchChange={(event) => onSearchChange(event.target.value)}
              placeholder="Пошук за назвою або ідентифікатором товару"
            />
          </div>
        </div>
      ) : null}
    </SurfaceSection>
  );
}
