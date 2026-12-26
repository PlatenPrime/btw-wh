import { MetricChip } from "@/components/shared/elements";
import { SurfaceSection } from "@/components/shared/layout";
import { typography } from "@/lib/typography";
import { cn } from "@/lib/utils";
import { SkuPackFlipsTable } from "@/modules/sku-analytics/components/tables/sku-pack-flips-table";
import type { SkuPackFlipCorrectTarget } from "@/modules/sku-analytics/components/tables/sku-pack-flips-table";
import type { PackFlipPlateauGroup } from "@/modules/sku-analytics/utils/group-pack-flip-findings";
import { AlertTriangle, ArrowLeftRight, CircleHelp } from "lucide-react";

export interface SkuPackFlipsContainerViewProps {
  groups: PackFlipPlateauGroup[];
  counts: { inverse: number; priceOnly: number; ambiguous: number };
  canCorrect: boolean;
  onCorrect: (target: SkuPackFlipCorrectTarget) => void;
}

const numberFormat = new Intl.NumberFormat("uk-UA");

export function SkuPackFlipsContainerView({
  groups,
  counts,
  canCorrect,
  onCorrect,
}: SkuPackFlipsContainerViewProps) {
  const total = counts.inverse + counts.priceOnly + counts.ambiguous;

  if (total === 0) {
    return (
      <p className={cn(typography.body, "text-muted-foreground")}>
        За ці дні все рівно — скачків немає.
      </p>
    );
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-2 sm:grid-cols-3">
        <MetricChip
          icon={ArrowLeftRight}
          tone="warning"
          label="Кратні стрибки"
          value={numberFormat.format(counts.inverse)}
        />
        <MetricChip
          icon={CircleHelp}
          tone="info"
          label="Лише ціна"
          value={numberFormat.format(counts.priceOnly)}
        />
        <MetricChip
          icon={AlertTriangle}
          tone="edit"
          label="Дивні стрибки"
          value={numberFormat.format(counts.ambiguous)}
        />
      </div>

      <SurfaceSection className="grid gap-3 p-0">
        <h2
          className={cn(
            typography.sectionTitle,
            "flex items-baseline gap-2 px-3 pt-3 tabular-nums",
          )}
        >
          Плато
          <span className={typography.caption}>
            {numberFormat.format(groups.length)}
          </span>
        </h2>
        {groups.length === 0 ? (
          <p className={cn(typography.body, "text-muted-foreground px-3 pb-3")}>
            За цим фільтром нічого немає.
          </p>
        ) : (
          <SkuPackFlipsTable
            items={groups}
            canCorrect={canCorrect}
            onCorrect={onCorrect}
          />
        )}
      </SurfaceSection>
    </div>
  );
}
