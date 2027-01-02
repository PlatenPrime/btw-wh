import { GridTileCard } from "@/components/shared/cards/grid-tile-card/GridTileCard";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface CatalogGridCardSkeletonProps {
  className?: string;
}

export function CatalogGridCardSkeleton({
  className,
}: CatalogGridCardSkeletonProps) {
  return (
    <GridTileCard
      className={cn(
        "flex h-full w-full flex-col gap-0 overflow-hidden p-0",
        className,
      )}
    >
      <Skeleton className="aspect-square w-full rounded-none" />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="grid gap-1 p-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-3 w-3/4" />
        </div>
        <div className="border-border/70 bg-muted/40 mt-auto grid grid-cols-2 gap-2 border-t p-2">
          <div className="flex items-center gap-1">
            <Skeleton className="size-3.5 shrink-0 rounded-sm" />
            <Skeleton className="h-3 w-full" />
          </div>
          <div className="flex items-center gap-1">
            <Skeleton className="size-3.5 shrink-0 rounded-sm" />
            <Skeleton className="h-3 w-3/4" />
          </div>
        </div>
      </div>
    </GridTileCard>
  );
}
