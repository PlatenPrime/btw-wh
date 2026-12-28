import { useDebounce } from "@/hooks/useDebounce";
import { getBoxes } from "@/modules/boxes/api/services/queries/getBoxes";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export interface UseBoxesQueryParams {
  page: number;
  limit: number;
  search?: string;
  enabled?: boolean;
}

export function useBoxesQuery({
  page,
  limit,
  search = "",
  enabled = true,
}: UseBoxesQueryParams) {
  const debouncedSearch = useDebounce(search, 500);

  return useQuery({
    queryKey: ["boxes", { page, limit, search: debouncedSearch }],
    queryFn: ({ signal }) =>
      getBoxes({
        page,
        limit,
        search: debouncedSearch,
        signal,
      }),
    placeholderData: keepPreviousData,
    enabled,
    staleTime: 5 * 60 * 1000,
  });
}
