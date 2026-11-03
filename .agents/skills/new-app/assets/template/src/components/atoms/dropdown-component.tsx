import React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { cn } from "@/lib/utils";

export function DropdownComponent({
  trigger,
  align = "start",
  children,
  className,
}: {
  trigger: React.ReactNode;
  align?: "start" | "center" | "end";
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent
        align={align}
        className={cn(
          "bg-popover shadow-md rounded-xl p-1.5 border border-border min-w-36 z-50",
          className
        )}
      >
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default DropdownComponent;
