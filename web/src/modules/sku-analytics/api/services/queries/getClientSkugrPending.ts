import { apiClient } from "@/lib/apiClient";
import type {
  ClientIngestKonkName,
  ClientSkugrPendingResponseDto,
} from "@/modules/sku-analytics/api/types";

/** GET /api/skugrs/client/:konkName/pending — черга груп для клієнтського fill. */
export const getClientSkugrPending = async (
  konkName: ClientIngestKonkName,
  signal?: AbortSignal,
): Promise<ClientSkugrPendingResponseDto> => {
  const res = await apiClient.get<ClientSkugrPendingResponseDto>(
    `skugrs/client/${konkName}/pending`,
    { signal },
  );
  return res.data;
};
