import { Button } from "@/components/ui/button";
import { iconSize } from "@/lib/typography";
import { AlertCircle } from "lucide-react";

interface ClientScrapeErrorListProps {
  errorCount: number;
  onOpen: () => void;
}

export function ClientScrapeErrorList({
  errorCount,
  onOpen,
}: ClientScrapeErrorListProps) {
  if (errorCount === 0) return null;

  return (
    <Button variant="outline" onClick={onOpen}>
      <AlertCircle className={iconSize.ui} />
      Помилки ({errorCount})
    </Button>
  );
}
