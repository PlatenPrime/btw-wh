import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { iconSize, typography } from "@/lib/typography";
import { cn } from "@/lib/utils";
import { Plug, RefreshCw } from "lucide-react";

interface ClientScrapeExtensionStatusProps {
  extensionAvailable: boolean | null;
  onRecheck: () => void;
}

export function ClientScrapeExtensionStatus({
  extensionAvailable,
  onRecheck,
}: ClientScrapeExtensionStatusProps) {
  if (extensionAvailable === null) {
    return (
      <Badge variant="outline" className="gap-1">
        <Plug className={iconSize.ui} />
        Перевірка розширення…
      </Badge>
    );
  }

  if (extensionAvailable) {
    return (
      <Badge variant="success" className="gap-1">
        <Plug className={iconSize.ui} />
        Розширення активне
      </Badge>
    );
  }

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="destructive" className="gap-1">
          <Plug className={iconSize.ui} />
          Розширення не підключено
        </Badge>
        <Button variant="outline" size="sm" onClick={onRecheck}>
          <RefreshCw className={iconSize.ui} />
          Перевірити
        </Button>
      </div>
      <p className={cn(typography.body, "text-destructive")}>
        Потрібне розпаковане розширення Chrome з теки{" "}
        <span className="font-medium">extensions/btw-client-scrape</span>.
        Завантажте розпаковане розширення, оновіть його після змін, потім
        оновіть сторінку. Чергу веде ця вкладка: залиште її відкритою на час
        прогону.
      </p>
    </div>
  );
}
