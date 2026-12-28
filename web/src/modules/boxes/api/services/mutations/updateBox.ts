import { apiClient } from "@/lib/apiClient";
import type { BoxResponseDto, UpdateBoxDto } from "@/modules/boxes/api/types";

export const updateBox = async ({
  id,
  data,
}: {
  id: string;
  data: UpdateBoxDto;
}): Promise<BoxResponseDto> => {
  const res = await apiClient.patch<BoxResponseDto>(`/boxes/id/${id}`, data);
  return res.data;
};
