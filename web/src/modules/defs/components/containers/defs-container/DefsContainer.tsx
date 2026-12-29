import { useListViewMode } from "@/hooks/useListViewMode";
import type { Def } from "@/modules/defs/api/types/dto";
import { DefsContainerView } from "@/modules/defs/components/containers/defs-container/DefsContainerView";

interface DefsContainerProps {
  defsData: Def;
}

export function DefsContainer({ defsData }: DefsContainerProps) {
  const { viewMode, setViewMode } = useListViewMode("defs");

  return (
    <DefsContainerView
      defsData={defsData}
      viewMode={viewMode}
      onViewModeChange={setViewMode}
    />
  );
}
