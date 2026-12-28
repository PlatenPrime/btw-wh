import type { ArtDto } from "@/modules/arts/api/types/dto";

export function getBoxArtDisplayName(
  artikul: string,
  nameukr?: string,
): string | null {
  const trimmed = nameukr?.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith(artikul)) {
    const rest = trimmed.slice(artikul.length).trim();
    return rest.length > 0 ? rest : null;
  }

  return trimmed;
}

export function getBoxArtProdChipValue(
  art?: Pick<ArtDto, "prod" | "prodName">,
): string | null {
  if (!art) return null;

  if (art.prod) {
    return art.prod.title ?? art.prodName ?? art.prod.name;
  }

  if (art.prodName) {
    return art.prodName;
  }

  return null;
}
