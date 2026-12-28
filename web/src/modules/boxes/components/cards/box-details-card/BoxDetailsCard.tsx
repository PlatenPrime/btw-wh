import { useOneArtQuery } from "@/modules/arts/api/hooks/queries/useOneArtQuery";
import type { BoxDto } from "@/modules/boxes/api/types";
import { BoxDetailsCardView } from "./BoxDetailsCardView";

interface BoxDetailsCardProps {
  box: BoxDto;
}

export function BoxDetailsCard({ box }: BoxDetailsCardProps) {
  const artQuery = useOneArtQuery(box.artikul);

  return (
    <BoxDetailsCardView box={box} art={artQuery.data?.data ?? undefined} />
  );
}
