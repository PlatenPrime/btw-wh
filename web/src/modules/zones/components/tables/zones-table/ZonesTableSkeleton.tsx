import { SurfaceSection } from "@/components/shared/layout";
import { ListTableSkeleton } from "@/components/shared/tables";

export function ZonesTableSkeleton() {
  return (
    <SurfaceSection className="p-2">
      <ListTableSkeleton columns={4} rows={10} />
    </SurfaceSection>
  );
}
