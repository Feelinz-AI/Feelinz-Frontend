"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Inbox } from "lucide-react";

export interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  actionButton?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  title = "No Data Found",
  description = "Try adjusting your search or filters, or add a new record to get started.",
  icon,
  actionLabel,
  onAction,
  actionButton,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-8 text-center min-h-[320px] w-full",
        className
      )}
    >
      <div className="mb-4 flex justify-center items-center">
        {icon ? (
          icon
        ) : (
          <div className="w-12 h-12 rounded-2xl bg-muted border border-border flex items-center justify-center">
            <Inbox className="w-6 h-6 text-muted-foreground" />
          </div>
        )}
      </div>

      <div className="space-y-1 max-w-sm">
        <h3 className="text-foreground font-semibold text-base tracking-tight">{title}</h3>
        <p className="text-muted-foreground text-xs sm:text-sm font-normal leading-relaxed">
          {description}
        </p>
      </div>

      {(actionButton || (actionLabel && onAction)) && (
        <div className="mt-4">
          {actionButton ? (
            actionButton
          ) : (
            <Button onClick={onAction} variant="outline" className="rounded-xl h-9 px-5 font-semibold text-xs">
              {actionLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export default EmptyState;
