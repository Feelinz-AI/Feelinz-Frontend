import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { cn } from "@/lib/utils";

export function ModalLayout({
  children,
  trigger,
  className,
  open,
  onOpenChange,
  preventOutsideClick = false,
  showCloseButton = false,
}: {
  children: React.ReactNode;
  trigger?: React.ReactNode;
  className?: string;
  open?: boolean;
  preventOutsideClick?: boolean;
  showCloseButton?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const preventClose = React.useCallback(
    (e: Event) => {
      if (preventOutsideClick) {
        e.preventDefault();
      }
    },
    [preventOutsideClick]
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTitle className={cn("sr-only", !open && "hidden")}>
        Modal Dialog
      </DialogTitle>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent
        showCloseButton={showCloseButton}
        onPointerDownOutside={preventClose}
        onEscapeKeyDown={preventClose}
        className={cn(
          "rounded-2xl min-w-[min(90vw,480px)] max-w-[min(90vw,540px)] p-0 gap-0 overflow-y-auto border border-border shadow-xl",
          className
        )}
      >
        <DialogDescription className={cn("sr-only", !open && "hidden")}>
          Modal window content
        </DialogDescription>
        {children}
      </DialogContent>
    </Dialog>
  );
}

export default ModalLayout;
