import { getBoxById } from "@/modules/boxes/api/services/queries/getBoxById";
import type { BoxResponseDto } from "@/modules/boxes/api/types";
import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";

export interface UseBoxByIdQueryParams {
  id: string;
  enabled?: boolean;
}

export function useBoxByIdQuery({ id, enabled = true }: UseBoxByIdQueryParams) {
  return useQuery<BoxResponseDto>({
    queryKey: ["boxes", id],
    queryFn: ({ signal }) => getBoxById({ id, signal }),
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000,
    retry: (failureCount, error) => {
      if (isAxiosError(error) && error.response?.status === 404) {
        return false;
      }
      return failureCount < 3;
    },
  });
}
