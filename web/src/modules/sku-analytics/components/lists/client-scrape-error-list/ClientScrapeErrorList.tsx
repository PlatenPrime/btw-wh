import { Button } from "@/components/ui/button";
import { iconSize } from "@/lib/typography";
import { cn } from "@/lib/utils";
import { AlertCircle } from "lucide-react";

interface ClientScrapeErrorListProps {
  errorCount: number;
  onOpen: () => void;
}

export function ClientScrapeErrorList({
  errorCount,
  onOpen,
}: ClientScrapeErrorListProps) {
  const hasErrors = errorCount > 0;

  return (
    <Button
      variant="outline"
      onClick={onOpen}
      disabled={!hasErrors}
      tabIndex={hasErrors ? undefined : -1}
      aria-hidden={!hasErrors}
      className={cn(!hasErrors && "pointer-events-none invisible")}
    >
      <AlertCircle className={iconSize.ui} />
      Помилки ({errorCount})
    </Button>
  );
}
