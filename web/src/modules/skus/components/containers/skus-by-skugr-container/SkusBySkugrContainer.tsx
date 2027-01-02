import { useListViewMode } from "@/hooks/useListViewMode";
import { SkusBySkugrContainerView } from "@/modules/skus/components/containers/skus-by-skugr-container/SkusBySkugrContainerView";
import type { SkusBySkugrContainerViewProps } from "@/modules/skus/components/containers/skus-by-skugr-container/SkusBySkugrContainerView";

export type SkusBySkugrContainerProps = Omit<
  SkusBySkugrContainerViewProps,
  "viewMode"
>;

export function SkusBySkugrContainer(props: SkusBySkugrContainerProps) {
  const { viewMode } = useListViewMode("skus");
  return <SkusBySkugrContainerView {...props} viewMode={viewMode} />;
}
