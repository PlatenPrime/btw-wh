import { getClientSkugrPending } from "@/modules/sku-analytics/api/services/queries/getClientSkugrPending";
import type { ClientIngestKonkName } from "@/modules/sku-analytics/api/types";
import { useQuery } from "@tanstack/react-query";

export interface UseClientSkugrPendingQueryParams {
  konkName: ClientIngestKonkName;
  enabled?: boolean;
}

export function useClientSkugrPendingQuery({
  konkName,
  enabled = true,
}: UseClientSkugrPendingQueryParams) {
  return useQuery({
    queryKey: ["skugrs", "client", konkName, "pending"],
    queryFn: ({ signal }) => getClientSkugrPending(konkName, signal),
    enabled,
    staleTime: 0,
  });
}
