import { apiClient } from "@/lib/apiClient";
import type {
  BoxesResponseDto,
  GetBoxesParams,
} from "@/modules/boxes/api/types";

export const getBoxes = async ({
  page,
  limit,
  search = "",
  signal,
}: GetBoxesParams): Promise<BoxesResponseDto> => {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    search,
  });

  const res = await apiClient.get<BoxesResponseDto>(
    `/boxes?${query.toString()}`,
    { signal },
  );

  return res.data;
};
