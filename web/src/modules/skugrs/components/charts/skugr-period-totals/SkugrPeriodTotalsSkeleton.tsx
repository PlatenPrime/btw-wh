import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function SkugrPeriodTotalsSkeleton() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
      {["stock", "change", "sales", "revenue"].map((key) => (
        <Card key={key} variant="compact" className="min-w-0">
          <div className="grid gap-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-3 w-40" />
            {key === "change" ? null : <Skeleton className="h-9 w-full" />}
          </div>
        </Card>
      ))}
    </div>
  );
}
