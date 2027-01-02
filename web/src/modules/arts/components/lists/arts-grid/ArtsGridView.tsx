import { ContentRevealStagger } from "@/components/shared/motion";
import { cn } from "@/lib/utils";
import type { ArtDto } from "@/modules/arts/api/types/dto";
import { ArtsGridCard } from "@/modules/arts/components/cards/arts-grid-card/ArtsGridCard";

interface ViewProps {
  arts: ArtDto[] | undefined;
}

export function ArtsGridView({ arts }: ViewProps) {
  if (!arts || arts.length === 0) {
    return (
      <div className="text-muted-foreground text-center">
        Немає даних для відображення
      </div>
    );
  }

  return (
    <ContentRevealStagger
      as="ul"
      className={cn(
        "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6",
      )}
    >
      {arts &&
        arts.map((art) => (
          <li key={art.artikul} className="flex">
            <ArtsGridCard art={art} />
          </li>
        ))}
    </ContentRevealStagger>
  );
}
