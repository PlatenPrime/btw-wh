export interface BoxDto {
  _id: string;
  artikul: string;
  barcodes: string[];
  quants: number[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateBoxDto {
  artikul: string;
  barcodes: string[];
  quants: number[];
}

export interface UpdateBoxDto {
  artikul?: string;
  barcodes?: string[];
  quants?: number[];
}

export interface BoxesPaginationDto {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface BoxesResponseDto {
  message: string;
  data: BoxDto[];
  pagination: BoxesPaginationDto;
}

export interface BoxResponseDto {
  message: string;
  data: BoxDto;
}

export interface DeleteBoxResponseDto {
  message: string;
}

export interface GetBoxesParams {
  page: number;
  limit: number;
  search?: string;
  signal?: AbortSignal;
}
