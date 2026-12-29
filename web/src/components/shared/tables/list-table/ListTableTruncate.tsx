import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { listTableCellTruncate } from "./listTableClasses";

interface ListTableTruncateProps {
  title: string;
  children?: ReactNode;
  className?: string;
}

export function ListTableTruncate({
  title,
  children,
  className,
}: ListTableTruncateProps) {
  return (
    <span
      title={title}
      className={cn("block", listTableCellTruncate, className)}
    >
      {children ?? title}
    </span>
  );
}
