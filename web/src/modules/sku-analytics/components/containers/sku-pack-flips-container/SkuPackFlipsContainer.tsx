import { RoleType } from "@/constants/roles";
import { useAuth } from "@/modules/auth/api/hooks/useAuth";
import type { PackFlipsPayload } from "@/modules/sku-analytics/api/types";
import { SkuPackFlipsContainerView } from "@/modules/sku-analytics/components/containers/sku-pack-flips-container/SkuPackFlipsContainerView";
import type { PackFlipKindFilter } from "@/modules/sku-analytics/components/controls/sku-pack-flips-controls";
import { CorrectPackFlipDialog } from "@/modules/sku-analytics/components/dialogs/correct-pack-flip-dialog";
import type { SkuPackFlipCorrectTarget } from "@/modules/sku-analytics/components/tables/sku-pack-flips-table";
import {
  countPackFlipPlateaus,
  filterPackFlipPlateaus,
  groupPackFlipFindings,
} from "@/modules/sku-analytics/utils/group-pack-flip-findings";
import { useMemo, useState } from "react";

export interface SkuPackFlipsContainerProps {
  data: PackFlipsPayload;
  dateFrom: string;
  dateTo: string;
  kindFilter: PackFlipKindFilter;
  search: string;
}

export function SkuPackFlipsContainer({
  data,
  dateFrom,
  dateTo,
  kindFilter,
  search,
}: SkuPackFlipsContainerProps) {
  const { hasRole } = useAuth();
  const canCorrect = hasRole(RoleType.ADMIN);
  const [correctTarget, setCorrectTarget] =
    useState<SkuPackFlipCorrectTarget | null>(null);

  const groups = useMemo(() => groupPackFlipFindings(data), [data]);
  const counts = useMemo(() => countPackFlipPlateaus(groups), [groups]);
  const visibleGroups = useMemo(
    () => filterPackFlipPlateaus(groups, kindFilter, search),
    [groups, kindFilter, search],
  );

  return (
    <>
      <SkuPackFlipsContainerView
        groups={visibleGroups}
        counts={counts}
        canCorrect={canCorrect}
        onCorrect={setCorrectTarget}
      />
      {canCorrect && correctTarget ? (
        <CorrectPackFlipDialog
          key={`${correctTarget.skuId}-${dateFrom}-${dateTo}`}
          skuId={correctTarget.skuId}
          skuTitle={correctTarget.title}
          dateFrom={dateFrom}
          dateTo={dateTo}
          initialAnchorDates={correctTarget.suggestedAnchorDates}
          open={Boolean(correctTarget)}
          onOpenChange={(open) => {
            if (!open) setCorrectTarget(null);
          }}
        />
      ) : null}
    </>
  );
}
