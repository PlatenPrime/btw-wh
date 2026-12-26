import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { iconSize, typography } from "@/lib/typography";
import type { PackFlipFindingKind } from "@/modules/sku-analytics/api/types";
import {
  formatPackFlipDate,
  formatPackFlipDateRange,
} from "@/modules/sku-analytics/utils/format-pack-flip-date";
import type { PackFlipPlateauGroup } from "@/modules/sku-analytics/utils/group-pack-flip-findings";
import { ExternalLink } from "lucide-react";
import { Link } from "react-router";

export interface SkuPackFlipCorrectTarget {
  skuId: string;
  title: string;
  suggestedAnchorDates: string[];
}

interface SkuPackFlipsTableProps {
  items: PackFlipPlateauGroup[];
  canCorrect: boolean;
  onCorrect: (target: SkuPackFlipCorrectTarget) => void;
}

const numberFormat = new Intl.NumberFormat("uk-UA", {
  maximumFractionDigits: 2,
});

const KIND_LABEL: Record<PackFlipFindingKind, string> = {
  inverse: "Кратний",
  "price-only": "Лише ціна",
  ambiguous: "Дивний",
};

const KIND_BADGE: Record<PackFlipFindingKind, "warning" | "info" | "edit"> = {
  inverse: "warning",
  "price-only": "info",
  ambiguous: "edit",
};

function formatPoint(stock: number, price: number): string {
  return `${numberFormat.format(stock)} / ${numberFormat.format(price)}`;
}

function PackFlipProductCell({ item }: { item: PackFlipPlateauGroup }) {
  const skuId = item.skuId.trim();
  const imageUrl = item.imageUrl.trim();
  const competitorUrl = item.url.trim();
  const title = item.title || item.productId;
  const fallback = title.slice(0, 2).toUpperCase();

  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar className="h-10 w-10 shrink-0 rounded-md">
        {imageUrl ? (
          <AvatarImage src={imageUrl} alt="" className="object-contain" />
        ) : null}
        <AvatarFallback className="rounded-md text-xs">
          {fallback}
        </AvatarFallback>
      </Avatar>
      <div className="grid min-w-0 gap-1">
        {skuId ? (
          <Link
            to={`/sku/skus/${skuId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="min-w-0 truncate font-medium hover:underline"
          >
            {title}
          </Link>
        ) : (
          <span className="truncate font-medium">{title}</span>
        )}
        <span className={typography.caption}>{item.productId}</span>
        {competitorUrl ? (
          <a
            href={competitorUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary inline-flex min-w-0 items-center gap-1 truncate hover:underline"
          >
            <ExternalLink className={iconSize.ui} />
            На сайті
          </a>
        ) : null}
      </div>
    </div>
  );
}

export function SkuPackFlipsTable({
  items,
  canCorrect,
  onCorrect,
}: SkuPackFlipsTableProps) {
  const colSpan = canCorrect ? 8 : 7;

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Товар</TableHead>
            <TableHead className="whitespace-nowrap">Плато</TableHead>
            <TableHead className="whitespace-nowrap">Дні у вікні</TableHead>
            <TableHead className="w-[1%] text-right whitespace-nowrap">
              ×
            </TableHead>
            <TableHead className="text-right whitespace-nowrap">Було</TableHead>
            <TableHead className="whitespace-nowrap">Якорі</TableHead>
            <TableHead className="whitespace-nowrap">Тип</TableHead>
            {canCorrect ? (
              <TableHead className="w-[1%] text-center whitespace-nowrap">
                Дія
              </TableHead>
            ) : null}
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={colSpan}
                className="text-muted-foreground text-center"
              >
                Немає позицій
              </TableCell>
            </TableRow>
          ) : (
            items.map((item) => {
              const skuId = item.skuId.trim();
              const canCorrectItem =
                canCorrect && Boolean(skuId) && item.kind !== "price-only";
              const windowDays = item.datesInWindow
                .map((date) => formatPackFlipDate(date))
                .join(", ");
              const anchors =
                item.suggestedAnchorDates.length > 0
                  ? item.suggestedAnchorDates
                      .map((date) => formatPackFlipDate(date))
                      .join(", ")
                  : "—";

              return (
                <TableRow key={item.id}>
                  <TableCell className="max-w-[360px]">
                    <PackFlipProductCell item={item} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap tabular-nums">
                    {formatPackFlipDateRange(
                      item.segmentDateFrom,
                      item.segmentDateTo,
                    )}
                  </TableCell>
                  <TableCell className="max-w-[220px] tabular-nums">
                    <span className="line-clamp-2">{windowDays || "—"}</span>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    ×{numberFormat.format(item.factor)}
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap tabular-nums">
                    {formatPoint(item.sampleFrom.stock, item.sampleFrom.price)}
                  </TableCell>
                  <TableCell className="max-w-[180px] tabular-nums">
                    <span className="line-clamp-2">{anchors}</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={KIND_BADGE[item.kind]}>
                      {KIND_LABEL[item.kind]}
                    </Badge>
                  </TableCell>
                  {canCorrect ? (
                    <TableCell className="text-center">
                      {canCorrectItem ? (
                        <Button
                          type="button"
                          variant="edit"
                          size="sm"
                          onClick={() =>
                            onCorrect({
                              skuId,
                              title: item.title || item.productId,
                              suggestedAnchorDates: item.suggestedAnchorDates,
                            })
                          }
                        >
                          Виправити
                        </Button>
                      ) : skuId ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          asChild
                        >
                          <Link
                            to={`/sku/skus/${skuId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Картка
                          </Link>
                        </Button>
                      ) : (
                        <span className={typography.caption}>—</span>
                      )}
                    </TableCell>
                  ) : null}
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
