import type { ReactNode } from "react";
import { GridTileCard } from "@/components/shared/cards/grid-tile-card/GridTileCard";
import { cn } from "@/lib/utils";

interface CatalogGridCardProps {
  media: ReactNode;
  badge?: ReactNode;
  title: ReactNode;
  meta?: ReactNode;
  className?: string;
}

export function CatalogGridCard({
  media,
  badge,
  title,
  meta,
  className,
}: CatalogGridCardProps) {
  return (
    <GridTileCard
      className={cn(
        "flex h-full w-full flex-col gap-0 overflow-hidden p-0",
        className,
      )}
    >
      <div className="bg-muted relative aspect-square w-full overflow-hidden">
        {badge ? (
          <div className="absolute top-2 left-2 z-10">{badge}</div>
        ) : null}
        <div className="flex size-full items-center justify-center [&_img]:size-full [&_img]:object-contain">
          {media}
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="min-w-0 p-2">{title}</div>
        {meta ? (
          <div className="border-border/70 bg-muted/40 mt-auto min-w-0 border-t p-2">
            {meta}
          </div>
        ) : null}
      </div>
    </GridTileCard>
  );
}
