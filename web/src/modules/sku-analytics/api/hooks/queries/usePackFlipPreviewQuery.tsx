import { getPackFlipPreview } from "@/modules/sku-analytics/api/services/queries/getPackFlipPreview";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export interface UsePackFlipPreviewQueryParams {
  skuId: string;
  dateFrom?: string;
  dateTo?: string;
  anchorDates?: string[];
  enabled?: boolean;
}

export function packFlipPreviewQueryKey({
  skuId,
  dateFrom,
  dateTo,
  anchorDates,
}: Omit<UsePackFlipPreviewQueryParams, "enabled">) {
  const sortedAnchors = [...(anchorDates ?? [])].sort();
  return [
    "sku-slices",
    "pack-flip-preview",
    skuId,
    dateFrom ?? "",
    dateTo ?? "",
    sortedAnchors.join(","),
  ] as const;
}

export function usePackFlipPreviewQuery({
  skuId,
  dateFrom,
  dateTo,
  anchorDates,
  enabled = false,
}: UsePackFlipPreviewQueryParams) {
  const canRun = Boolean(skuId);

  return useQuery({
    queryKey: packFlipPreviewQueryKey({
      skuId,
      dateFrom,
      dateTo,
      anchorDates,
    }),
    queryFn: ({ signal }) =>
      getPackFlipPreview({
        skuId,
        dateFrom,
        dateTo,
        anchorDates,
        signal,
      }),
    enabled: canRun && enabled,
    placeholderData: keepPreviousData,
    staleTime: 15 * 1000,
  });
}
