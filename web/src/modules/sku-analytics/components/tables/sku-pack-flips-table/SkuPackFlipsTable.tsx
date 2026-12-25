import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { iconSize } from "@/lib/typography";
import type { PackFlipFindingDto } from "@/modules/sku-analytics/api/types";
import { ExternalLink } from "lucide-react";
import { Link } from "react-router";

export type SkuPackFlipsTableVariant = "patched" | "priceOnly" | "ambiguous";

interface SkuPackFlipsTableProps {
  variant: SkuPackFlipsTableVariant;
  items: PackFlipFindingDto[];
  canPatchSlice?: boolean;
  onPatchSlice?: (item: PackFlipFindingDto) => void;
}

const numberFormat = new Intl.NumberFormat("uk-UA", {
  maximumFractionDigits: 2,
});

function formatPoint(stock: number, price: number): string {
  return `${numberFormat.format(stock)} / ${numberFormat.format(price)}`;
}

function PackFlipProductCell({ item }: { item: PackFlipFindingDto }) {
  const skuId = item.skuId?.trim() ?? "";
  const imageUrl = item.imageUrl?.trim() ?? "";
  const competitorUrl = item.url?.trim() ?? "";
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
        <span className="text-muted-foreground truncate font-mono text-xs">
          {item.productId}
        </span>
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
  variant,
  items,
  canPatchSlice = false,
  onPatchSlice,
}: SkuPackFlipsTableProps) {
  const showPatched = variant === "patched";
  const showActions = canPatchSlice && Boolean(onPatchSlice);
  const colSpan = (showPatched ? 6 : 5) + (showActions ? 1 : 0);

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Товар</TableHead>
            <TableHead className="whitespace-nowrap">Дата</TableHead>
            <TableHead className="whitespace-nowrap">Порівняно з</TableHead>
            <TableHead className="w-[1%] text-right whitespace-nowrap">
              ×
            </TableHead>
            <TableHead className="text-right whitespace-nowrap">Було</TableHead>
            {showPatched ? (
              <TableHead className="text-right whitespace-nowrap">
                Як має бути
              </TableHead>
            ) : null}
            {showActions ? (
              <TableHead className="w-[1%] text-right whitespace-nowrap">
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
              const skuId = item.skuId?.trim() ?? "";
              const canPatchItem = showActions && Boolean(skuId);

              return (
                <TableRow
                  key={`${item.productId}-${item.date}-${item.neighborDate}-${item.kind}`}
                >
                  <TableCell className="max-w-[360px]">
                    <PackFlipProductCell item={item} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap tabular-nums">
                    {item.date}
                  </TableCell>
                  <TableCell className="whitespace-nowrap tabular-nums">
                    {item.neighborDate}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    ×{item.factor}
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap tabular-nums">
                    {formatPoint(item.from.stock, item.from.price)}
                  </TableCell>
                  {showPatched ? (
                    <TableCell className="text-right whitespace-nowrap tabular-nums">
                      {item.patched
                        ? formatPoint(item.patched.stock, item.patched.price)
                        : "—"}
                    </TableCell>
                  ) : null}
                  {showActions ? (
                    <TableCell className="text-right">
                      {canPatchItem ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => onPatchSlice?.(item)}
                        >
                          Виправити зріз
                        </Button>
                      ) : (
                        <span className="text-muted-foreground text-xs">—</span>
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
