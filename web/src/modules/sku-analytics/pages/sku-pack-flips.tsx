import { SidebarInsetLayout } from "@/components/layout/sidebar-inset-layout/SidebarInsetLayout";
import { SkuPackFlipsControls } from "@/modules/sku-analytics/components/controls/sku-pack-flips-controls";
import type { PackFlipKindFilter } from "@/modules/sku-analytics/components/controls/sku-pack-flips-controls";
import { SkuPackFlipsFetcher } from "@/modules/sku-analytics/components/fetchers/sku-pack-flips-fetcher";
import { useSkuPackFlipsParams } from "@/modules/sku-analytics/hooks/useSkuPackFlipsParams";
import { useCallback, useState } from "react";

export function SkuPackFlips() {
  const { konk, dateFrom, dateTo, hasRun, setKonk, setDateRange, markRun } =
    useSkuPackFlipsParams();

  const [refreshKey, setRefreshKey] = useState(0);
  const [isFetching, setIsFetching] = useState(false);
  const [hasResults, setHasResults] = useState(false);
  const [kindFilter, setKindFilter] = useState<PackFlipKindFilter>("all");
  const [search, setSearch] = useState("");

  const isFiltersReady = Boolean(konk && dateFrom && dateTo);
  const canFetch = hasRun && isFiltersReady;

  const handleSubmit = useCallback(() => {
    if (!isFiltersReady) {
      return;
    }

    if (hasRun) {
      if (!isFetching) {
        setRefreshKey((current) => current + 1);
      }
      return;
    }

    markRun();
  }, [isFiltersReady, hasRun, isFetching, markRun]);

  const handleKonkChange = useCallback(
    (value: string) => {
      setHasResults(false);
      setKindFilter("all");
      setSearch("");
      setIsFetching(false);
      setRefreshKey(0);
      setKonk(value);
    },
    [setKonk],
  );

  const handleDateRangeChange = useCallback(
    (from: string, to: string) => {
      setHasResults(false);
      setKindFilter("all");
      setSearch("");
      setIsFetching(false);
      setRefreshKey(0);
      setDateRange(from, to);
    },
    [setDateRange],
  );

  return (
    <SidebarInsetLayout headerText="Скачки фасовки">
      <div className="grid gap-4 p-2">
        <SkuPackFlipsControls
          konk={konk}
          dateFrom={dateFrom}
          dateTo={dateTo}
          isSubmitReady={isFiltersReady}
          isFetching={isFetching}
          hasResults={canFetch && hasResults}
          kindFilter={kindFilter}
          search={search}
          onKonkChange={handleKonkChange}
          onDateRangeChange={handleDateRangeChange}
          onSubmit={handleSubmit}
          onKindFilterChange={setKindFilter}
          onSearchChange={setSearch}
        />

        {!canFetch ? (
          <p className="text-muted-foreground text-sm">
            Обери конкурента й період.
          </p>
        ) : (
          <SkuPackFlipsFetcher
            konkName={konk}
            dateFrom={dateFrom}
            dateTo={dateTo}
            refreshKey={refreshKey}
            kindFilter={kindFilter}
            search={search}
            onFetchingChange={setIsFetching}
            onHasResultsChange={setHasResults}
          />
        )}
      </div>
    </SidebarInsetLayout>
  );
}
