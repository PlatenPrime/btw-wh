import type {
  PackFlipFindingDto,
  PackFlipFindingKind,
  PackFlipPointDto,
  PackFlipsPayload,
} from "@/modules/sku-analytics/api/types";

export interface PackFlipPlateauGroup {
  id: string;
  kind: PackFlipFindingKind;
  skuId: string;
  productId: string;
  title: string;
  url: string;
  imageUrl: string;
  factor: number;
  segmentDateFrom: string;
  segmentDateTo: string;
  suggestedAnchorDates: string[];
  datesInWindow: string[];
  findings: PackFlipFindingDto[];
  sampleFrom: PackFlipPointDto;
  samplePatched?: PackFlipPointDto;
}

function uniqueSorted(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))].sort();
}

function plateauKey(item: PackFlipFindingDto): string {
  const sku = item.skuId?.trim() || item.productId;
  const from = item.segmentDateFrom?.trim() ?? "";
  const to = item.segmentDateTo?.trim() ?? "";
  if (from && to) {
    return `${sku}|${item.kind}|${from}|${to}`;
  }
  return `${sku}|${item.kind}`;
}

function collectFindings(data: PackFlipsPayload): PackFlipFindingDto[] {
  return [...data.patched, ...data.priceOnly, ...data.ambiguous];
}

export function groupPackFlipFindings(
  data: PackFlipsPayload,
): PackFlipPlateauGroup[] {
  const buckets = new Map<string, PackFlipFindingDto[]>();

  for (const item of collectFindings(data)) {
    const key = plateauKey(item);
    const current = buckets.get(key);
    if (current) {
      current.push(item);
    } else {
      buckets.set(key, [item]);
    }
  }

  const groups: PackFlipPlateauGroup[] = [];

  for (const [id, findings] of buckets) {
    const sorted = [...findings].sort((a, b) => a.date.localeCompare(b.date));
    const first = sorted[0];
    if (!first) continue;

    const datesInWindow = uniqueSorted(sorted.map((item) => item.date));
    const suggestedAnchorDates = uniqueSorted(
      sorted.flatMap((item) => item.suggestedAnchorDates ?? []),
    );
    const patchedFinding = sorted.find((item) => item.patched);

    groups.push({
      id,
      kind: first.kind,
      skuId: first.skuId?.trim() ?? "",
      productId: first.productId,
      title: first.title,
      url: first.url,
      imageUrl: first.imageUrl,
      factor: first.factor,
      segmentDateFrom:
        first.segmentDateFrom?.trim() || datesInWindow[0] || first.date,
      segmentDateTo:
        first.segmentDateTo?.trim() ||
        datesInWindow[datesInWindow.length - 1] ||
        first.date,
      suggestedAnchorDates,
      datesInWindow,
      findings: sorted,
      sampleFrom: first.from,
      samplePatched: patchedFinding?.patched,
    });
  }

  return [...groups].sort((a, b) => {
    const kindOrder = a.kind.localeCompare(b.kind);
    if (kindOrder !== 0) return kindOrder;
    const dateOrder = a.segmentDateFrom.localeCompare(b.segmentDateFrom);
    if (dateOrder !== 0) return dateOrder;
    return a.productId.localeCompare(b.productId);
  });
}

export function countPackFlipPlateaus(groups: PackFlipPlateauGroup[]): {
  inverse: number;
  priceOnly: number;
  ambiguous: number;
} {
  let inverse = 0;
  let priceOnly = 0;
  let ambiguous = 0;

  for (const group of groups) {
    if (group.kind === "inverse") inverse += 1;
    else if (group.kind === "price-only") priceOnly += 1;
    else ambiguous += 1;
  }

  return { inverse, priceOnly, ambiguous };
}

export function filterPackFlipPlateaus(
  groups: PackFlipPlateauGroup[],
  kind: PackFlipFindingKind | "all",
  search: string,
): PackFlipPlateauGroup[] {
  const query = search.trim().toLowerCase();

  return groups.filter((group) => {
    if (kind !== "all" && group.kind !== kind) return false;
    if (!query) return true;
    const haystack = `${group.title} ${group.productId}`.toLowerCase();
    return haystack.includes(query);
  });
}
