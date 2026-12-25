import { getClientSlicePending } from "@/modules/sku-analytics/api/services/queries/getClientSlicePending";
import type { ClientIngestKonkName } from "@/modules/sku-analytics/api/types";
import { useQuery } from "@tanstack/react-query";

export interface UseClientSlicePendingQueryParams {
  konkName: ClientIngestKonkName;
  date?: string;
  enabled?: boolean;
}

export function useClientSlicePendingQuery({
  konkName,
  date,
  enabled = true,
}: UseClientSlicePendingQueryParams) {
  return useQuery({
    queryKey: [
      "sku-slices",
      "client",
      konkName,
      "pending",
      date ?? (enabled ? "open" : "deferred"),
    ],
    queryFn: ({ signal }) => getClientSlicePending(konkName, date, signal),
    enabled,
    staleTime: 0,
  });
}
