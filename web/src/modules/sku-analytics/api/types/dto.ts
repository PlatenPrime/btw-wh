import type { SkuDto, SkusPagination } from "@/modules/skus/api/types";

export interface SkuSliceRowDto {
  productId: string;
  stock: number;
  price: number;
  sku: SkuDto | null;
}

export interface SkuSliceRotationMetaDto {
  cycleDays: number;
  dayIndex: number;
  dueCount: number;
}

export interface SkuSliceDayStatsDto {
  filled: number;
  invalid: number;
  errorCount: number;
  dueTotal?: number;
  abortReason?: string;
}

export interface SkuSliceDayStatusDto {
  konkName: string;
  date: string;
  rotationMeta: SkuSliceRotationMetaDto | null;
  stats: SkuSliceDayStatsDto | null;
  pointsTotal: number;
  pointsInvalid: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface SkuSliceDayStatusResponseDto {
  message: string;
  data: SkuSliceDayStatusDto;
}

export interface GetSkuSliceDayStatusParams {
  konkName: string;
  date: string;
  signal?: AbortSignal;
}

export interface SkuSliceDayInvalidPayload {
  konkName: string;
  date: string;
  items: SkuSliceRowDto[];
}

export interface SkuSliceDayInvalidResponseDto {
  message: string;
  data: SkuSliceDayInvalidPayload;
  pagination: SkusPagination;
}

export interface GetSkuSliceDayInvalidParams {
  konkName: string;
  date: string;
  page: number;
  limit: number;
  signal?: AbortSignal;
}

export interface SkuManufacturersPieItemDto {
  title: string;
  salesPcs: number;
  salesUah: number;
}

export type SkuManufacturersPiePayload = Record<
  string,
  SkuManufacturersPieItemDto
>;

export interface SkuManufacturersPieResponseDto {
  message: string;
  data: SkuManufacturersPiePayload;
}

export interface SkuKonksPieItemDto {
  title: string;
  salesPcs: number;
  salesUah: number;
}

export type SkuKonksPiePayload = Record<string, SkuKonksPieItemDto>;

export interface SkuKonksPieTotalDto {
  title: string;
  salesPcs: number;
  salesUah: number;
}

export interface SkuKonksPieResponseDto {
  message: string;
  data: SkuKonksPiePayload;
  all?: SkuKonksPieTotalDto;
}

export interface SkuSelectionPieItemDto {
  title: string;
  konkName: string;
  productId: string;
  imageUrl: string;
  salesPcs: number;
  salesUah: number;
  sharePcs: number;
  shareUah: number;
}

export type SkuSelectionPiePayload = Record<string, SkuSelectionPieItemDto>;

export interface SkuSelectionPieTotalDto {
  title: string;
  salesPcs: number;
  salesUah: number;
}

export interface SkuSelectionPieResponseDto {
  message: string;
  data: SkuSelectionPiePayload;
  all: SkuSelectionPieTotalDto;
}

export interface PostSkuSelectionPieBody {
  /** Manual picks; omit when selectAll=true. */
  skuIds?: string[];
  selectAll?: boolean;
  search?: string;
  konkName?: string;
  prodName?: string;
  dateFrom: string;
  dateTo: string;
}

export interface SkuKonkProdSkugrGroupSalesItemDto {
  skugrId: string;
  title: string;
  salesPcs: number;
  salesUah: number;
}

export interface SkuKonkProdSkugrGroupsSalesTotalDto {
  title: string;
  salesPcs: number;
  salesUah: number;
}

export interface SkuKonkProdSkugrGroupsSalesResponseDto {
  message: string;
  data: SkuKonkProdSkugrGroupSalesItemDto[];
  all: SkuKonkProdSkugrGroupsSalesTotalDto;
}

export interface SkuSkugrSkusSalesItemDto {
  skuId: string;
  title: string;
  productId?: string;
  imageUrl?: string | null;
  salesPcs: number;
  salesUah: number;
}

export interface SkuSkugrSkusSalesTotalDto {
  title: string;
  salesPcs: number;
  salesUah: number;
}

export interface SkuSkugrSkusSalesResponseDto {
  message: string;
  skugrTitle: string;
  data: SkuSkugrSkusSalesItemDto[];
  all: SkuSkugrSkusSalesTotalDto;
}

/** Позиція черги клієнтського дозаповнення Air-зрізу (GET client/air/pending). */
export interface AirClientPendingItemDto {
  skuId: string;
  productId: string;
  title: string;
  url: string;
}

export interface AirClientPendingPayload {
  date: string;
  items: AirClientPendingItemDto[];
}

export interface AirClientPendingResponseDto {
  message: string;
  data: AirClientPendingPayload;
}

/** Body для PUT client/air/sku/:skuId. */
export interface PutAirClientSkuSliceBodyDto {
  sourceUrl: string;
  html: string;
  httpStatus?: number;
}

export type AirClientSkuSliceStatus = "saved" | "skipped";

export interface PutAirClientSkuSliceDataDto {
  status: AirClientSkuSliceStatus;
  date: string;
  productId: string;
  stock: number;
  price: number;
}

export interface PutAirClientSkuSliceResponseDto {
  message: string;
  data: PutAirClientSkuSliceDataDto;
}

export interface PutAirClientSkuSliceParams {
  skuId: string;
  body: PutAirClientSkuSliceBodyDto;
  signal?: AbortSignal;
}

export type ClientIngestKonkName = "air" | "balun" | "dojdevik";

export interface ClientSlicePendingItemDto {
  skuId: string;
  productId: string;
  title: string;
  url: string;
}

export interface ClientSlicePendingPayload {
  date: string;
  items: ClientSlicePendingItemDto[];
  rotation?: SkuSliceRotationMetaDto | null;
}

export interface ClientSlicePendingResponseDto {
  message: string;
  data: ClientSlicePendingPayload;
}

export interface ClientSkugrPendingItemDto {
  skugrId: string;
  title: string;
  url: string;
  prodName: string;
}

export interface ClientSkugrPendingPayload {
  items: ClientSkugrPendingItemDto[];
}

export interface ClientSkugrPendingResponseDto {
  message: string;
  data: ClientSkugrPendingPayload;
}

export interface PutClientSkuSliceCartDto {
  quantity: number;
  graphqlPrice: number | null;
}

export interface PutClientSkuSliceBodyDto {
  sourceUrl: string;
  html: string;
  cart?: PutClientSkuSliceCartDto;
  date?: string;
  httpStatus?: number;
}

export interface PutClientSkuSliceParams {
  konkName: ClientIngestKonkName;
  skuId: string;
  body: PutClientSkuSliceBodyDto;
  signal?: AbortSignal;
}

export type PutClientSkuSliceResponseDto = PutAirClientSkuSliceResponseDto;

export interface FillClientSkugrPageAirBodyDto {
  sourceUrl: string;
  pageUrl: string;
  products: Array<{
    productId: string;
    title: string;
    url: string;
    imageUrl: string;
  }>;
  nextPageUrl: string | null;
  hasListingMarkup: boolean;
}

export interface FillClientSkugrPagePromBodyDto {
  sourceUrl: string;
  pageUrl: string;
  html: string;
}

export type FillClientSkugrPageBodyDto =
  | FillClientSkugrPageAirBodyDto
  | FillClientSkugrPagePromBodyDto;

export interface FillClientSkugrPageStatsDto {
  fetched: number;
  dedupedByUrl: number;
  skippedAlreadyInGroup: number;
  skippedNoProductId: number;
  skippedProductIdConflict: number;
  skippedNonNewskuManufacturer: number;
  promotedFromNewsku: number;
  linkedExisting: number;
  created: number;
  updatedUrl?: number;
}

export interface FillClientSkugrPageResponseDto {
  message: string;
  data: {
    stats: FillClientSkugrPageStatsDto;
    nextPageUrl: string | null;
    productsOnPage: number;
  };
}

export interface FillClientSkugrPageParams {
  konkName: ClientIngestKonkName;
  skugrId: string;
  body: FillClientSkugrPageBodyDto;
  signal?: AbortSignal;
}

export interface ClientIngestApiError {
  message: string;
  code?: string;
  errors?: Array<{ path: string[]; message: string }>;
}

export interface PackFlipPointDto {
  stock: number;
  price: number;
}

export type PackFlipFindingKind = "inverse" | "price-only" | "ambiguous";

export interface PackFlipFindingDto {
  productId: string;
  skuId: string;
  title: string;
  url: string;
  imageUrl: string;
  kind: PackFlipFindingKind;
  date: string;
  neighborDate: string;
  factor: number;
  from: PackFlipPointDto;
  patched?: PackFlipPointDto;
  segmentDateFrom?: string;
  segmentDateTo?: string;
  suggestedAnchorDates?: string[];
}

export interface PackFlipsPayload {
  konkName: string;
  dates: string[];
  patched: PackFlipFindingDto[];
  priceOnly: PackFlipFindingDto[];
  ambiguous: PackFlipFindingDto[];
}

export interface PackFlipsResponseDto {
  message: string;
  data: PackFlipsPayload;
}

export interface GetPackFlipsParams {
  konkName: string;
  dateFrom: string;
  dateTo: string;
  signal?: AbortSignal;
}

export type PackFlipDayAction = "keep" | "rescale" | "anchor" | "skip";
export type PackFlipSegmentKind = "inverse" | "ambiguous";

export interface PackFlipPreviewDayDto {
  date: string;
  from: PackFlipPointDto | null;
  to: PackFlipPointDto | null;
  action: PackFlipDayAction;
  inWindow: boolean;
}

export interface PackFlipPreviewSegmentDto {
  kind: PackFlipSegmentKind;
  dateFrom: string;
  dateTo: string;
  factor: number;
  suggestedAnchorDates: string[];
}

export interface PackFlipPreviewPayload {
  skuId: string;
  konkName: string;
  productId: string;
  suggestedAnchorDates: string[];
  confirmedAnchorDates: string[];
  segments: PackFlipPreviewSegmentDto[];
  days: PackFlipPreviewDayDto[];
}

export interface PackFlipPreviewResponseDto {
  message: string;
  data: PackFlipPreviewPayload;
}

export interface GetPackFlipPreviewParams {
  skuId: string;
  dateFrom?: string;
  dateTo?: string;
  anchorDates?: string[];
  signal?: AbortSignal;
}

export interface CorrectPackFlipBodyDto {
  anchorDates: string[];
}

export interface DiscoverBandSpikeBodyDto {
  konkName: string;
  stockMin: number;
  stockMax: number;
  dateFrom: string;
  dateTo: string;
}

export interface DiscoverBandSpikeRunDto {
  dateFrom: string;
  dateTo: string;
  peakStock: number;
}

export interface DiscoverBandSpikeItemDto {
  skuId: string | null;
  productId: string;
  title: string | null;
  imageUrl: string | null;
  runs: DiscoverBandSpikeRunDto[];
}

export interface DiscoverBandSpikePayload {
  konkName: string;
  window: { dateFrom: string; dateTo: string };
  band: { min: number; max: number };
  items: DiscoverBandSpikeItemDto[];
}

export interface DiscoverBandSpikeResponseDto {
  message: string;
  data: DiscoverBandSpikePayload;
}

export interface DiscoverBandSpikeParams extends DiscoverBandSpikeBodyDto {
  signal?: AbortSignal;
}
