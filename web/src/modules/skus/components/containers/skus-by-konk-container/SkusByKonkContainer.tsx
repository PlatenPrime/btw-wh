import { useListViewMode } from "@/hooks/useListViewMode";
import { SkusByKonkContainerView } from "@/modules/skus/components/containers/skus-by-konk-container/SkusByKonkContainerView";
import type { SkusByKonkContainerViewProps } from "@/modules/skus/components/containers/skus-by-konk-container/SkusByKonkContainerView";

export type SkusByKonkContainerProps = Omit<
  SkusByKonkContainerViewProps,
  "viewMode"
>;

export function SkusByKonkContainer(props: SkusByKonkContainerProps) {
  const { viewMode } = useListViewMode("skus");
  return <SkusByKonkContainerView {...props} viewMode={viewMode} />;
}
