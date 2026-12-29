import { SurfaceSection } from "@/components/shared/layout";
import { ListTableSkeleton } from "@/components/shared/tables";

export function SkugrsTableSkeleton() {
  return (
    <SurfaceSection className="p-2">
      <ListTableSkeleton columns={6} rows={10} />
    </SurfaceSection>
  );
}
