import { ListViewModeToggle, SelectLimit } from "@/components/shared/controls";
import { SurfaceSection } from "@/components/shared/layout";
import { SearchFiltersLayout } from "@/components/shared/search/search-filters-layout";
import { SearchPanel } from "@/components/shared/search/search-panel/SearchPanel";
import { useBoxesParams } from "@/modules/boxes/hooks/useBoxesParams";
import { useListViewMode } from "@/hooks/useListViewMode";

export function BoxesControls() {
  const { search, setSearch, limit, setLimit } = useBoxesParams();
  const { viewMode, setViewMode } = useListViewMode("boxes");

  return (
    <SurfaceSection className="grid gap-2">
      <SearchFiltersLayout
        searchSlot={
          <div className="max-w-md">
            <SearchPanel
              search={search}
              onSearchChange={(event) => setSearch(event.target.value)}
              placeholder="Пошук за артикулом або штрихкодом..."
            />
          </div>
        }
        filtersSlot={
          <div className="flex flex-wrap items-center gap-2">
            <SelectLimit
              limit={limit}
              setLimit={setLimit}
              limitOptions={[10, 20, 50, 100]}
            />
            <ListViewModeToggle value={viewMode} onChange={setViewMode} />
          </div>
        }
      />
    </SurfaceSection>
  );
}
