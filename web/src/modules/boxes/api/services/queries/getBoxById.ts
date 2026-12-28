import { apiClient } from "@/lib/apiClient";
import type { BoxResponseDto } from "@/modules/boxes/api/types";

export const getBoxById = async ({
  id,
  signal,
}: {
  id: string;
  signal?: AbortSignal;
}): Promise<BoxResponseDto> => {
  const res = await apiClient.get<BoxResponseDto>(`/boxes/id/${id}`, {
    signal,
  });
  return res.data;
};
