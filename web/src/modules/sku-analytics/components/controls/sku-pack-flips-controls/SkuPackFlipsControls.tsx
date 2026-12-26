import { useKonksQuery } from "@/modules/konks/api/hooks/queries/useKonksQuery";
import {
  SkuPackFlipsControlsView,
  type SkuPackFlipsControlsViewProps,
} from "@/modules/sku-analytics/components/controls/sku-pack-flips-controls/SkuPackFlipsControlsView";

export type SkuPackFlipsControlsProps = Omit<
  SkuPackFlipsControlsViewProps,
  "konks"
>;

export function SkuPackFlipsControls({
  konk,
  dateFrom,
  dateTo,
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
}: SkuPackFlipsControlsProps) {
  const konksQuery = useKonksQuery();
  const konks = konksQuery.data?.data ?? [];

  return (
    <SkuPackFlipsControlsView
      konk={konk}
      dateFrom={dateFrom}
      dateTo={dateTo}
      konks={konks}
      isSubmitReady={isSubmitReady}
      isFetching={isFetching}
      hasResults={hasResults}
      kindFilter={kindFilter}
      search={search}
      onKonkChange={onKonkChange}
      onDateRangeChange={onDateRangeChange}
      onSubmit={onSubmit}
      onKindFilterChange={onKindFilterChange}
      onSearchChange={onSearchChange}
    />
  );
}
