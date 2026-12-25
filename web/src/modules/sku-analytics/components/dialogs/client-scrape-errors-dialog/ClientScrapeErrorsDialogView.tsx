import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { iconSize, typography } from "@/lib/typography";
import { cn } from "@/lib/utils";
import { CLIENT_SCRAPE_ERROR_LIST_LIMIT } from "@/modules/sku-analytics/constants/client-scrape";
import type { ClientScrapeErrorItem } from "@/modules/sku-analytics/hooks/useClientScrapeSession";
import { formatClientScrapeErrorText } from "@/modules/sku-analytics/utils/client-scrape-format";
import { RotateCw } from "lucide-react";

interface ClientScrapeErrorsDialogViewProps {
  title: string;
  errors: ClientScrapeErrorItem[];
  disabled: boolean;
  onRetryItem: (id: string) => void;
  onRetryAll: () => void;
}

export function ClientScrapeErrorsDialogView({
  title,
  errors,
  disabled,
  onRetryItem,
  onRetryAll,
}: ClientScrapeErrorsDialogViewProps) {
  const visible = errors.slice(0, CLIENT_SCRAPE_ERROR_LIST_LIMIT);

  return (
    <DialogContent className="sm:max-w-[560px]">
      <DialogHeader>
        <DialogTitle>Помилки: {title}</DialogTitle>
        <DialogDescription>
          Список не змінює висоту карток на пульті. Повтор доступний після
          зупинки черги.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={typography.caption}>
          Показано {visible.length} з {errors.length}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled || errors.length === 0}
          onClick={onRetryAll}
        >
          <RotateCw className={iconSize.ui} />
          Повторити помилки
        </Button>
      </div>

      <ul className="grid max-h-[420px] gap-2 overflow-y-auto">
        {visible.map((entry) => (
          <li
            key={entry.id}
            className="border-border grid min-w-0 gap-1 rounded-lg border p-2"
          >
            <span
              className={cn(typography.body, "truncate")}
              title={entry.title}
            >
              {entry.title}
            </span>
            <span className={cn(typography.caption, "text-destructive")}>
              {formatClientScrapeErrorText(entry.code, entry.message)}
            </span>
            <Button
              variant="outline"
              size="sm"
              className="w-fit"
              disabled={disabled}
              onClick={() => onRetryItem(entry.id)}
            >
              <RotateCw className={iconSize.ui} />
              Повторити
            </Button>
          </li>
        ))}
      </ul>
    </DialogContent>
  );
}
