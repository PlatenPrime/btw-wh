import { BoxDetailsCardSkeleton } from "@/modules/boxes/components/cards/box-details-card";

export function BoxContainerSkeleton() {
  return (
    <div className="grid gap-2">
      <BoxDetailsCardSkeleton />
    </div>
  );
}
