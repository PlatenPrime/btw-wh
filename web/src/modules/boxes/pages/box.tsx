import { SidebarInsetLayout } from "@/components/layout/sidebar-inset-layout/SidebarInsetLayout";
import { useBoxByIdQuery } from "@/modules/boxes/api/hooks/queries/useBoxByIdQuery";
import {
  BoxContainer,
  BoxContainerSkeleton,
} from "@/modules/boxes/components/containers/box-container";
import { BoxFetcher } from "@/modules/boxes/components/fetchers/box-fetcher";
import { useParams } from "react-router";

export function Box() {
  const { id } = useParams<{ id: string }>();
  const boxQuery = useBoxByIdQuery({ id: id ?? "", enabled: !!id });
  const artikul = boxQuery.data?.data?.artikul;

  if (!id) {
    return (
      <SidebarInsetLayout headerText="Коробка">
        <main className="p-4">
          <p className="text-muted-foreground text-center">
            Ідентифікатор коробки не вказано
          </p>
        </main>
      </SidebarInsetLayout>
    );
  }

  return (
    <SidebarInsetLayout headerText={artikul ? `Коробка ${artikul}` : "Коробка"}>
      <main className="p-2">
        <BoxFetcher
          id={id}
          ContainerComponent={({ box }) => <BoxContainer box={box} />}
          SkeletonComponent={BoxContainerSkeleton}
        />
      </main>
    </SidebarInsetLayout>
  );
}
