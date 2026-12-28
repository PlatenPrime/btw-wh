import { apiClient } from "@/lib/apiClient";
import type { BoxResponseDto, CreateBoxDto } from "@/modules/boxes/api/types";

export const createBox = async (
  data: CreateBoxDto,
): Promise<BoxResponseDto> => {
  const res = await apiClient.post<BoxResponseDto>("/boxes", data);
  return res.data;
};
