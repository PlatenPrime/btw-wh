import { apiClient } from "@/lib/apiClient";
import type {
  PutClientSkuSliceParams,
  PutClientSkuSliceResponseDto,
} from "@/modules/sku-analytics/api/types";

/** PUT /api/sku-slices/client/:konkName/sku/:skuId — запис точки зрізу з HTML (+ cart для Prom). */
export async function putClientSkuSlice({
  konkName,
  skuId,
  body,
  signal,
}: PutClientSkuSliceParams): Promise<PutClientSkuSliceResponseDto> {
  const res = await apiClient.put<PutClientSkuSliceResponseDto>(
    `sku-slices/client/${konkName}/sku/${skuId}`,
    body,
    { signal },
  );
  return res.data;
}
