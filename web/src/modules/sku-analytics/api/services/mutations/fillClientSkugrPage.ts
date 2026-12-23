import { apiClient } from "@/lib/apiClient";
import type {
  FillClientSkugrPageParams,
  FillClientSkugrPageResponseDto,
} from "@/modules/sku-analytics/api/types";

/** POST /api/skugrs/client/:konkName/id/:id/fill-page — одна сторінка лістингу. */
export async function fillClientSkugrPage({
  konkName,
  skugrId,
  body,
  signal,
}: FillClientSkugrPageParams): Promise<FillClientSkugrPageResponseDto> {
  const res = await apiClient.post<FillClientSkugrPageResponseDto>(
    `skugrs/client/${konkName}/id/${skugrId}/fill-page`,
    body,
    { signal },
  );
  return res.data;
}
