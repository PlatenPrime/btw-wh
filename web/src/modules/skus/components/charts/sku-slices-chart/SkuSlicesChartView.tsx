import { DataRefetchOverlay } from "@/components/shared/feedback/data-refetch-overlay/DataRefetchOverlay";
import { SliceRangeChartView } from "@/components/shared/charts/slice-range-chart";
import type { SliceRangeChartPoint } from "@/types/charts-range";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export interface SkuSlicesChartViewProps {
  items: SliceRangeChartPoint[];
  showStock: boolean;
  showPrice: boolean;
  onShowStockChange: (value: boolean) => void;
  onShowPriceChange: (value: boolean) => void;
  isFetching: boolean;
  isLoading: boolean;
  canPatchSlice?: boolean;
  onPatchSlice?: () => void;
  canCorrectBandSpike?: boolean;
  onCorrectBandSpike?: () => void;
}

export function SkuSlicesChartView({
  items,
  showStock,
  showPrice,
  onShowStockChange,
  onShowPriceChange,
  isFetching,
  isLoading,
  canPatchSlice = false,
  onPatchSlice,
  canCorrectBandSpike = false,
  onCorrectBandSpike,
}: SkuSlicesChartViewProps) {
  const showChart = showStock || showPrice;

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <Switch
            id="sku-chart-show-stock"
            checked={showStock}
            onCheckedChange={onShowStockChange}
            className="data-[state=checked]:bg-[color:var(--chart-1)]"
          />
          <Label
            htmlFor="sku-chart-show-stock"
            className="text-muted-foreground cursor-pointer text-sm"
          >
            Залишок
          </Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch
            id="sku-chart-show-price"
            checked={showPrice}
            onCheckedChange={onShowPriceChange}
            className="data-[state=checked]:bg-[color:var(--chart-2)]"
          />
          <Label
            htmlFor="sku-chart-show-price"
            className="text-muted-foreground cursor-pointer text-sm"
          >
            Ціна
          </Label>
        </div>
        {canPatchSlice && onPatchSlice ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onPatchSlice}
          >
            Виправити зріз
          </Button>
        ) : null}
        {canCorrectBandSpike && onCorrectBandSpike ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onCorrectBandSpike}
          >
            Виправити стрибок
          </Button>
        ) : null}
      </div>
      <DataRefetchOverlay isFetching={isFetching} isLoading={isLoading}>
        {showChart ? (
          <SliceRangeChartView
            data={items}
            showStock={showStock}
            showPrice={showPrice}
          />
        ) : (
          <div className="text-muted-foreground rounded-md border border-dashed p-4 text-center text-sm">
            Увімкніть хоча б одну серію: Залишок або Ціна.
          </div>
        )}
      </DataRefetchOverlay>
    </div>
  );
}
