import { SurfaceSection } from "@/components/shared/layout";
import { ListTableSkeleton } from "@/components/shared/tables";

export function DefsTableSkeleton() {
  return (
    <SurfaceSection className="p-2">
      <ListTableSkeleton columns={9} rows={8} />
    </SurfaceSection>
  );
}
