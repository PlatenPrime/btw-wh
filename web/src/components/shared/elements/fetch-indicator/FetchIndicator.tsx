import { LoaderPinwheel } from "lucide-react";

interface FetchIndicatorProps {
  total: number;
  isFetching: boolean;
  icon: React.ReactNode;
}

export function FetchIndicator({
  total,
  isFetching,
  icon,
}: FetchIndicatorProps) {
  return (
    <div className="flex w-full items-center justify-between gap-4 md:w-auto">
      <p className="text-muted-foreground flex items-center gap-1">
        {isFetching ? <LoaderPinwheel className="animate-spin" /> : icon}
        {total}
      </p>
    </div>
  );
}
