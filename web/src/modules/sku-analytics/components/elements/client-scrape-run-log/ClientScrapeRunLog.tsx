import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { iconSize, typography } from "@/lib/typography";
import { cn } from "@/lib/utils";
import type { ClientScrapeKonkName } from "@/lib/client-scrape";
import { CLIENT_SCRAPE_KONK_LABEL } from "@/modules/sku-analytics/constants/client-scrape";
import type { ClientScrapeLogEntry } from "@/modules/sku-analytics/hooks/useClientScrapeSession";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef } from "react";

const FILTERS: Array<ClientScrapeKonkName | "all"> = [
  "all",
  "air",
  "balun",
  "dojdevik",
];

interface ClientScrapeRunLogProps {
  logs: ClientScrapeLogEntry[];
  open: boolean;
  filter: ClientScrapeKonkName | "all";
  onOpenChange: (open: boolean) => void;
  onFilterChange: (filter: ClientScrapeKonkName | "all") => void;
}

function levelClass(level: ClientScrapeLogEntry["level"]): string {
  if (level === "error") return "text-destructive";
  if (level === "warn") return "text-warning-foreground";
  if (level === "ok") return "text-success";
  return "text-foreground";
}

export function ClientScrapeRunLog({
  logs,
  open,
  filter,
  onOpenChange,
  onFilterChange,
}: ClientScrapeRunLogProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const visible =
    filter === "all" ? logs : logs.filter((entry) => entry.konk === filter);

  useEffect(() => {
    if (!open) return;
    const node = scrollerRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [open, visible.length]);

  return (
    <Collapsible open={open} onOpenChange={onOpenChange}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="sm" className="w-fit">
            <ChevronDown
              className={cn(
                iconSize.ui,
                "transition-transform",
                open && "rotate-180",
              )}
            />
            {open ? "Сховати лог" : `Показати лог (${logs.length})`}
          </Button>
        </CollapsibleTrigger>
        {open ? (
          <div className="flex flex-wrap gap-1">
            {FILTERS.map((item) => (
              <Button
                key={item}
                size="sm"
                variant={filter === item ? "info" : "outline"}
                onClick={() => onFilterChange(item)}
              >
                {item === "all" ? "Усі" : CLIENT_SCRAPE_KONK_LABEL[item]}
              </Button>
            ))}
          </div>
        ) : null}
      </div>
      <CollapsibleContent className="pt-2">
        <div
          ref={scrollerRef}
          className="border-border bg-card/40 max-h-64 overflow-auto rounded-lg border p-3"
        >
          {visible.length === 0 ? (
            <p className={typography.body}>Поки немає записів.</p>
          ) : (
            <ul className="grid gap-1">
              {visible.map((entry) => (
                <li
                  key={entry.id}
                  className={cn(typography.body, levelClass(entry.level))}
                >
                  <span className="text-muted-foreground tabular-nums">
                    {new Date(entry.at).toLocaleTimeString("uk-UA", {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                  </span>{" "}
                  {entry.konk ? `${CLIENT_SCRAPE_KONK_LABEL[entry.konk]} · ` : ""}
                  {entry.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
