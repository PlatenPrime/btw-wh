import { SurfaceSection } from "@/components/shared/layout";
import { Skeleton } from "@/components/ui/skeleton";
import { ClientScrapeKonkCardSkeleton } from "@/modules/sku-analytics/components/cards/client-scrape-konk-card";

export function ClientScrapeContainerSkeleton() {
  return (
    <div className="grid gap-4">
      <SurfaceSection className="grid gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="grid gap-1">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-80" />
          </div>
          <Skeleton className="h-6 w-40 rounded-full" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-36" />
        </div>
      </SurfaceSection>

      <section className="grid gap-3">
        <Skeleton className="h-5 w-44" />
        <div className="grid gap-3 md:grid-cols-3">
          <div className="min-w-0">
            <ClientScrapeKonkCardSkeleton />
          </div>
          <div className="min-w-0">
            <ClientScrapeKonkCardSkeleton />
          </div>
          <div className="min-w-0">
            <ClientScrapeKonkCardSkeleton />
          </div>
        </div>
      </section>

      <section className="grid gap-3">
        <Skeleton className="h-5 w-48" />
        <div className="grid gap-3 md:grid-cols-3">
          <div className="min-w-0">
            <ClientScrapeKonkCardSkeleton />
          </div>
          <div className="min-w-0">
            <ClientScrapeKonkCardSkeleton />
          </div>
          <div className="min-w-0">
            <ClientScrapeKonkCardSkeleton />
          </div>
        </div>
      </section>

      <Skeleton className="h-8 w-36" />
    </div>
  );
}
