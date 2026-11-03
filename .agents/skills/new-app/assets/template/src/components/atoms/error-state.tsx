"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AlertCircle } from "lucide-react";

export interface ErrorStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  retryLabel?: string;
  onRetry?: () => void;
  actionButton?: React.ReactNode;
  className?: string;
}

export function ErrorState({
  title = "Couldn't load data",
  description = "Something went wrong while fetching this data. Please try again.",
  icon,
  retryLabel = "Retry",
  onRetry,
  actionButton,
  className,
}: ErrorStateProps) {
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
          <div className="w-12 h-12 rounded-2xl bg-destructive/10 border border-destructive/20 flex items-center justify-center">
            <AlertCircle className="w-6 h-6 text-destructive" />
          </div>
        )}
      </div>

      <div className="space-y-1 max-w-sm">
        <h3 className="text-foreground font-semibold text-base tracking-tight">{title}</h3>
        <p className="text-muted-foreground text-xs sm:text-sm font-normal leading-relaxed">
          {description}
        </p>
      </div>

      {(actionButton || onRetry) && (
        <div className="mt-4">
          {actionButton ? (
            actionButton
          ) : (
            <Button
              variant="outline"
              onClick={onRetry}
              className="rounded-xl h-9 px-5 font-semibold text-xs"
            >
              {retryLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export default ErrorState;
