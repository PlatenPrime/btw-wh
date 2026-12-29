import { useListViewMode } from "@/hooks/useListViewMode";
import { CompetitorSkusContainerView } from "@/modules/skus/components/containers/competitor-skus-container/CompetitorSkusContainerView";
import type { CompetitorSkusContainerViewProps } from "@/modules/skus/components/containers/competitor-skus-container/CompetitorSkusContainerView";

export type CompetitorSkusContainerProps = Omit<
  CompetitorSkusContainerViewProps,
  "viewMode"
> & {
  persistView?: boolean;
};

export function CompetitorSkusContainer({
  persistView = true,
  ...props
}: CompetitorSkusContainerProps) {
  const { viewMode } = useListViewMode("skus");
  return (
    <CompetitorSkusContainerView
      {...props}
      viewMode={persistView ? viewMode : "grid"}
    />
  );
}
