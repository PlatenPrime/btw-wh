import { apiClient } from "@/lib/apiClient";
import type {
  ClientIngestKonkName,
  ClientSlicePendingResponseDto,
} from "@/modules/sku-analytics/api/types";

/** GET /api/sku-slices/client/:konkName/pending — черга client-ingest зрізу. */
export const getClientSlicePending = async (
  konkName: ClientIngestKonkName,
  signal?: AbortSignal,
): Promise<ClientSlicePendingResponseDto> => {
  const res = await apiClient.get<ClientSlicePendingResponseDto>(
    `sku-slices/client/${konkName}/pending`,
    { signal },
  );
  return res.data;
};
