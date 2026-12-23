import { putClientSkuSlice } from "@/modules/sku-analytics/api/services/mutations/putClientSkuSlice";
import type {
  ClientIngestApiError,
  PutClientSkuSliceParams,
  PutClientSkuSliceResponseDto,
} from "@/modules/sku-analytics/api/types";
import { useMutation } from "@tanstack/react-query";
import type { AxiosError } from "axios";

export function usePutClientSkuSliceMutation() {
  return useMutation<
    PutClientSkuSliceResponseDto,
    AxiosError<ClientIngestApiError>,
    PutClientSkuSliceParams
  >({
    mutationFn: (params) => putClientSkuSlice(params),
  });
}
