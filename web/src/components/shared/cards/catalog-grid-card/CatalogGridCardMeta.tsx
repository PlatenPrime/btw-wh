import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { iconSize, typography } from "@/lib/typography";

interface CatalogGridCardMetaProps {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
  className?: string;
}

export function CatalogGridCardMeta({
  icon: Icon,
  label,
  children,
  className,
}: CatalogGridCardMetaProps) {
  return (
    <div
      className={cn("flex min-w-0 items-center gap-1", className)}
      title={label}
    >
      <Icon
        className={cn(iconSize.inline, "text-muted-foreground")}
        aria-hidden
      />
      <span className="sr-only">{label}</span>
      <div className={cn("min-w-0 truncate", typography.gridSubtitle)}>
        {children}
      </div>
    </div>
  );
}
