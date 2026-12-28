import { DetailPanelCard } from "@/components/shared/cards";
import { MetricChip } from "@/components/shared/elements";
import { CardTitle } from "@/components/ui/card";
import { typography } from "@/lib/typography";
import type { ArtDto } from "@/modules/arts/api/types/dto";
import { ArtDialogImage } from "@/modules/arts/components/dialogs/art-dialog-image/ArtDialogImage";
import type { BoxDto } from "@/modules/boxes/api/types";
import { BoxChipList } from "@/modules/boxes/components/elements/box-chip-list";
import { formatBoxQuant } from "@/modules/boxes/utils/format-box-count";
import {
  getBoxArtDisplayName,
  getBoxArtProdChipValue,
} from "@/modules/boxes/utils/get-box-art-display-name";
import { Factory } from "lucide-react";
import { Link } from "react-router";

interface BoxDetailsCardViewProps {
  box: BoxDto;
  art?: ArtDto;
}

function BoxDetailSectionLabel({ children }: { children: string }) {
  return <span className={typography.sectionLabel}>{children}</span>;
}

export function BoxDetailsCardView({ box, art }: BoxDetailsCardViewProps) {
  const displayName = getBoxArtDisplayName(box.artikul, art?.nameukr);
  const prodChipValue = getBoxArtProdChipValue(art);

  return (
    <DetailPanelCard className="gap-0 overflow-hidden p-0">
      <section className="border-border grid min-w-0 gap-3 border-b p-4 sm:p-5">
        <div className="flex min-w-0 items-start gap-4">
          <ArtDialogImage
            artikul={box.artikul}
            imageClassName="size-16 shrink-0 rounded-lg border border-border sm:size-20"
          />
          <div className="grid min-w-0 flex-1 gap-2">
            <Link to={`/arts/${box.artikul}`} className="hover:underline">
              <CardTitle className={typography.detailTitle}>
                {box.artikul}
              </CardTitle>
            </Link>
            {displayName ? (
              <p className={typography.detailSubtitle}>{displayName}</p>
            ) : null}
          </div>
        </div>
        {prodChipValue ? (
          <MetricChip
            icon={Factory}
            imageUrl={art?.prod?.imageUrl}
            tone="muted"
            label="Виробник"
            value={prodChipValue}
            className="w-full sm:w-fit sm:max-w-full"
          />
        ) : null}
      </section>

      <div className="grid sm:grid-cols-2 sm:items-stretch">
        <section className="border-border grid min-w-0 gap-3 self-start p-4 sm:border-r sm:p-5">
          <BoxDetailSectionLabel>Штрихкоди</BoxDetailSectionLabel>
          <BoxChipList items={box.barcodes} emptyLabel="Штрихкодів немає" />
        </section>

        <section className="border-border grid min-w-0 gap-3 self-start border-t p-4 sm:border-t-0 sm:p-5">
          <BoxDetailSectionLabel>Фасовки</BoxDetailSectionLabel>
          <BoxChipList
            items={box.quants.map((quant) => `${formatBoxQuant(quant)} шт`)}
            emptyLabel="Фасовок немає"
          />
        </section>
      </div>
    </DetailPanelCard>
  );
}
