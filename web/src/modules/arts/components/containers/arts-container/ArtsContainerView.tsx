import {
  ListViewModeToggle,
  PaginationControls,
  SelectLimit,
} from "@/components/shared/controls";
import { SearchFiltersLayout } from "@/components/shared/search/search-filters-layout";
import { SearchPanel } from "@/components/shared/search/search-panel/SearchPanel";
import { SurfaceSection } from "@/components/shared/layout";
import type { ArtDto, ArtsDto } from "@/modules/arts/api/types/dto";
import { ArtsGrid } from "@/modules/arts/components/lists/arts-grid/ArtsGrid.tsx";
import { ArtsTable } from "@/modules/arts/components/tables/arts-table";
import type { ListViewMode } from "@/types/list-view-mode";

interface ArtsContainerViewProps {
  data: ArtsDto;
  arts: ArtDto[];
  isPending: boolean;
  page: number;
  limit: number;
  search: string;
  viewMode: ListViewMode;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  onSearchChange: (search: string) => void;
  onViewModeChange: (mode: ListViewMode) => void;
}

export function ArtsContainerView({
  data,
  arts,
  isPending,
  page,
  limit,
  search,
  viewMode,
  onPageChange,
  onLimitChange,
  onSearchChange,
  onViewModeChange,
}: ArtsContainerViewProps) {
  return (
    <main className="grid max-w-screen grid-cols-1 gap-2 p-2">
      <SurfaceSection className="grid gap-2">
        <SearchFiltersLayout
          searchSlot={
            <div className="max-w-md">
              <SearchPanel
                search={search}
                onSearchChange={(e) => onSearchChange(e.target.value)}
                placeholder="Пошук: артикул, ключ виробника, назви..."
              />
            </div>
          }
          filtersSlot={
            <div className="flex flex-wrap items-center gap-2">
              <SelectLimit
                limit={limit}
                setLimit={onLimitChange}
                limitOptions={[10, 20, 50, 100]}
              />
              <ListViewModeToggle
                value={viewMode}
                onChange={onViewModeChange}
              />
            </div>
          }
        />
      </SurfaceSection>
      <SurfaceSection>
        <div className="grid gap-2">
          <PaginationControls
            currentPage={page}
            totalPages={data.totalPages}
            total={data.total}
            onPageChange={onPageChange}
            isPending={isPending}
          />
          {viewMode === "table" ? (
            <ArtsTable arts={arts} />
          ) : (
            <ArtsGrid arts={arts} />
          )}
        </div>
      </SurfaceSection>
    </main>
  );
}
