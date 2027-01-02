import type { ArtDto } from "@/modules/arts/api/types/dto";
import { ArtsGridCardView } from "@/modules/arts/components/cards/arts-grid-card/ArtsGridCardView";

interface GridCardProps {
  art: ArtDto;
}

export function ArtsGridCard({ art }: GridCardProps) {
  const nameukr = art.nameukr?.trim()
    ? art.nameukr.slice(10).trim() || art.nameukr
    : art.artikul;

  return (
    <ArtsGridCardView
      artikul={art.artikul}
      nameukr={nameukr}
      prodTitle={art.prod?.title || art.prodName}
      zone={art.zone}
    />
  );
}
