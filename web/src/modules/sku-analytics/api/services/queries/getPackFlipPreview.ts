import { apiClient } from "@/lib/apiClient";
import type {
  GetPackFlipPreviewParams,
  PackFlipPreviewResponseDto,
} from "@/modules/sku-analytics/api/types";

export const getPackFlipPreview = async ({
  skuId,
  dateFrom,
  dateTo,
  anchorDates,
  signal,
}: GetPackFlipPreviewParams): Promise<PackFlipPreviewResponseDto> => {
  const params = new URLSearchParams();
  if (dateFrom) params.set("dateFrom", dateFrom);
  if (dateTo) params.set("dateTo", dateTo);
  if (anchorDates && anchorDates.length > 0) {
    params.set("anchorDates", [...anchorDates].sort().join(","));
  }

  const query = params.toString();
  const res = await apiClient.get<PackFlipPreviewResponseDto>(
    query
      ? `sku-slices/sku/${skuId}/pack-flips?${query}`
      : `sku-slices/sku/${skuId}/pack-flips`,
    { signal },
  );
  return res.data;
};
