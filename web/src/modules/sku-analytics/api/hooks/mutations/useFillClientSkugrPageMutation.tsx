import { fillClientSkugrPage } from "@/modules/sku-analytics/api/services/mutations/fillClientSkugrPage";
import type {
  ClientIngestApiError,
  FillClientSkugrPageParams,
  FillClientSkugrPageResponseDto,
} from "@/modules/sku-analytics/api/types";
import { useMutation } from "@tanstack/react-query";
import type { AxiosError } from "axios";

export function useFillClientSkugrPageMutation() {
  return useMutation<
    FillClientSkugrPageResponseDto,
    AxiosError<ClientIngestApiError>,
    FillClientSkugrPageParams
  >({
    mutationFn: (params) => fillClientSkugrPage(params),
  });
}
