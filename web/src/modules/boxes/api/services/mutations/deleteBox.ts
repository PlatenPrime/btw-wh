import { apiClient } from "@/lib/apiClient";
import type { DeleteBoxResponseDto } from "@/modules/boxes/api/types";

export const deleteBox = async (id: string): Promise<DeleteBoxResponseDto> => {
  const res = await apiClient.delete<DeleteBoxResponseDto>(`/boxes/id/${id}`);
  return res.data;
};
