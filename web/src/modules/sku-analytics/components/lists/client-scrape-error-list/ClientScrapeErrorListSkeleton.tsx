import { Skeleton } from "@/components/ui/skeleton";

export function ClientScrapeErrorListSkeleton() {
  return (
    <div className="flex items-center justify-between gap-2">
      <Skeleton className="h-8 w-28" />
      <Skeleton className="h-8 w-36" />
    </div>
  );
}
