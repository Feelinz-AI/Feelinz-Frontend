import React from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet";
import { cn } from "@/lib/utils";

export function SideModalLayout({
  children,
  trigger,
  className,
  open,
  showCloseButton = true,
  onOpenChange,
}: {
  children: React.ReactNode;
  trigger?: React.ReactNode;
  className?: string;
  open?: boolean;
  showCloseButton?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTitle className="sr-only">Side Drawer</SheetTitle>
      {trigger && <SheetTrigger asChild>{trigger}</SheetTrigger>}
      <SheetContent
        className={cn("rounded-2xl overflow-auto", className)}
        showCloseButton={showCloseButton}
      >
        <SheetDescription className="sr-only">Side drawer content</SheetDescription>
        {children}
      </SheetContent>
    </Sheet>
  );
}

export default SideModalLayout;
