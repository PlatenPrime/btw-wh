import type { DeficitItem } from "@/modules/defs/api/types/dto";

export function getDeficitStatus(item: DeficitItem): "limited" | "critical" {
  if (item.status) {
    return item.status;
  }
  if (item.sharikQuant <= item.quant) {
    return "critical";
  }
  if (item.sharikQuant <= item.defLimit) {
    return "limited";
  }
  return "limited";
}
