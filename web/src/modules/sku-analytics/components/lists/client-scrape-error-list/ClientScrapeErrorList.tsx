import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { iconSize, typography } from "@/lib/typography";
import { cn } from "@/lib/utils";
import { CLIENT_SCRAPE_ERROR_LIST_LIMIT } from "@/modules/sku-analytics/constants/client-scrape";
import type { ClientScrapeErrorItem } from "@/modules/sku-analytics/hooks/useClientScrapeSession";
import { ChevronDown, RotateCw } from "lucide-react";

interface ClientScrapeErrorListProps {
  errors: ClientScrapeErrorItem[];
  disabled: boolean;
  onRetryItem: (id: string) => void;
  onRetryAll: () => void;
}

export function ClientScrapeErrorList({
  errors,
  disabled,
  onRetryItem,
  onRetryAll,
}: ClientScrapeErrorListProps) {
  if (errors.length === 0) return null;

  const visible = errors.slice(0, CLIENT_SCRAPE_ERROR_LIST_LIMIT);

  return (
    <Collapsible>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="sm" className="w-fit">
            <ChevronDown className={iconSize.ui} />
            Помилки ({errors.length})
          </Button>
        </CollapsibleTrigger>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={onRetryAll}
        >
          <RotateCw className={iconSize.ui} />
          Повторити помилки
        </Button>
      </div>
      <CollapsibleContent className="pt-2">
        <ul className="grid gap-2">
          {visible.map((entry) => (
            <li
              key={entry.id}
              className="grid min-w-0 gap-1 rounded-lg border border-border p-2"
            >
              <span className={cn(typography.body, "truncate")} title={entry.title}>
                {entry.title}
              </span>
              <span className={cn(typography.caption, "text-destructive")}>
                {entry.code ? `${entry.code}: ` : ""}
                {entry.message}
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
      </CollapsibleContent>
    </Collapsible>
  );
}
