import { DetailPanelCard } from "@/components/shared/cards";
import { MetricChipSkeleton } from "@/components/shared/elements";
import { Skeleton } from "@/components/ui/skeleton";

export function BoxDetailsCardSkeleton() {
  return (
    <DetailPanelCard className="gap-0 overflow-hidden p-0">
      <section className="border-border grid min-w-0 gap-3 border-b p-4 sm:p-5">
        <div className="flex min-w-0 items-start gap-4">
          <Skeleton className="size-16 shrink-0 rounded-lg sm:size-20" />
          <div className="grid min-w-0 flex-1 gap-2">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-4 w-full max-w-md" />
          </div>
        </div>
        <MetricChipSkeleton className="w-full sm:w-56" />
      </section>

      <div className="grid sm:grid-cols-2 sm:items-stretch">
        <section className="border-border grid min-w-0 gap-3 self-start p-4 sm:border-r sm:p-5">
          <Skeleton className="h-3 w-20" />
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-8 w-36 rounded-md" />
            <Skeleton className="h-8 w-36 rounded-md" />
          </div>
        </section>

        <section className="border-border grid min-w-0 gap-3 self-start border-t p-4 sm:border-t-0 sm:p-5">
          <Skeleton className="h-3 w-16" />
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-8 w-24 rounded-md" />
          </div>
        </section>
      </div>
    </DetailPanelCard>
  );
}
