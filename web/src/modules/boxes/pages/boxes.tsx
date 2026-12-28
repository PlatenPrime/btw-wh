import { SidebarInsetLayout } from "@/components/layout/sidebar-inset-layout/SidebarInsetLayout";
import { BoxesHeaderActions } from "@/modules/boxes/components/actions/boxes-header-actions";
import {
  BoxesContainer,
  BoxesContainerSkeleton,
} from "@/modules/boxes/components/containers/boxes-container";
import { BoxesControls } from "@/modules/boxes/components/controls/boxes-controls";
import { BoxesFetcher } from "@/modules/boxes/components/fetchers/boxes-fetcher";
import { useBoxesParams } from "@/modules/boxes/hooks/useBoxesParams";

export function Boxes() {
  const { page, limit, search, setPage } = useBoxesParams();

  return (
    <SidebarInsetLayout headerText="Коробки">
      <div className="grid gap-2 p-2">
        <BoxesHeaderActions />
        <BoxesControls />
        <BoxesFetcher
          params={{ page, limit, search }}
          ContainerComponent={({ data }) => (
            <BoxesContainer data={data} onPageChange={setPage} />
          )}
          SkeletonComponent={BoxesContainerSkeleton}
        />
      </div>
    </SidebarInsetLayout>
  );
}
