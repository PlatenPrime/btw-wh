import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface ListTableShellProps {
  children: ReactNode;
  className?: string;
}

export function ListTableShell({ children, className }: ListTableShellProps) {
  return (
    <div
      className={cn(
        "w-full min-w-0 overflow-x-auto overflow-y-auto",
        className,
      )}
    >
      {children}
    </div>
  );
}
