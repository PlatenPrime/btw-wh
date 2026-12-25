import { Dialog } from "@/components/ui/dialog";
import type { ClientScrapeErrorItem } from "@/modules/sku-analytics/hooks/useClientScrapeSession";
import { ClientScrapeErrorsDialogView } from "./ClientScrapeErrorsDialogView";

interface ClientScrapeErrorsDialogProps {
  open: boolean;
  title: string;
  errors: ClientScrapeErrorItem[];
  disabled: boolean;
  onOpenChange: (open: boolean) => void;
  onRetryItem: (id: string) => void;
  onRetryAll: () => void;
}

export function ClientScrapeErrorsDialog({
  open,
  title,
  errors,
  disabled,
  onOpenChange,
  onRetryItem,
  onRetryAll,
}: ClientScrapeErrorsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <ClientScrapeErrorsDialogView
        title={title}
        errors={errors}
        disabled={disabled}
        onRetryItem={onRetryItem}
        onRetryAll={onRetryAll}
      />
    </Dialog>
  );
}
