import { cn } from "@/lib/utils";
import { ArtGridCardSkeleton } from "@/modules/arts/components/cards/arts-grid-card/ArtGridCardSkeleton";

export function ArtsGridSkeleton() {
  return (
    <ul
      className={cn(
        "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6",
      )}
    >
      {Array.from({ length: 20 }).map((_, i) => (
        <li key={i} className="flex">
          <ArtGridCardSkeleton />
        </li>
      ))}
    </ul>
  );
}
