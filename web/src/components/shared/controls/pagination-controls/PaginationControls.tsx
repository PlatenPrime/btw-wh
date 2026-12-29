import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const TOTAL_FORMAT = new Intl.NumberFormat("uk-UA");

type Props = {
  currentPage: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
  isPending?: boolean;
};

export function PaginationControls({
  currentPage,
  totalPages,
  total,
  onPageChange,
  isPending = false,
}: Props) {
  if (isPending) {
    return <Skeleton className="h-12" />;
  }

  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-2 md:w-auto md:justify-center md:gap-4">
      <Button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        variant="outline"
      >
        ← Назад
      </Button>

      <div className="flex items-center gap-3">
        {totalPages <= 1 ? (
          <span className="text-muted-foreground text-sm">1</span>
        ) : (
          <span className="text-muted-foreground flex items-center text-sm text-nowrap">
            {currentPage} / {totalPages}
          </span>
        )}
        <span className="text-muted-foreground text-sm text-nowrap tabular-nums">
          Всього: {TOTAL_FORMAT.format(total)}
        </span>
      </div>

      <Button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        variant="outline"
      >
        Далі →
      </Button>
    </div>
  );
}
