import { SurfaceSection } from "@/components/shared/layout";
import { ListTableSkeleton } from "@/components/shared/tables";

export function PalletsTableSkeleton() {
  return (
    <SurfaceSection className="p-2">
      <ListTableSkeleton columns={6} rows={8} />
    </SurfaceSection>
  );
}
