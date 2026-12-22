import { getClientSlicePending } from "@/modules/sku-analytics/api/services/queries/getClientSlicePending";
import type { ClientIngestKonkName } from "@/modules/sku-analytics/api/types";
import { useQuery } from "@tanstack/react-query";

export interface UseClientSlicePendingQueryParams {
  konkName: ClientIngestKonkName;
  enabled?: boolean;
}

export function useClientSlicePendingQuery({
  konkName,
  enabled = true,
}: UseClientSlicePendingQueryParams) {
  return useQuery({
    queryKey: ["sku-slices", "client", konkName, "pending"],
    queryFn: ({ signal }) => getClientSlicePending(konkName, signal),
    enabled,
    staleTime: 0,
  });
}
