"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import React from "react";

export interface LoadingStateProps {
  label?: string;
  variant?: "table" | "grid" | "cards" | "form" | "custom";
  rows?: number;
  cols?: number;
  className?: string;
  custom?: React.ReactNode;
  children?: React.ReactNode;
}

export function LoadingState({
  label = "",
  variant = "table",
  rows = 5,
  cols = 5,
  className,
  custom,
  children,
}: LoadingStateProps) {
  if (variant === "custom" || custom || children) {
    return (
      <div className={cn("space-y-3 w-full", className)}>
        {label && <p className="text-[13px] font-normal text-muted-foreground px-1">{label}</p>}
        {custom || children}
      </div>
    );
  }

  if (variant === "grid" || variant === "cards") {
    return (
      <div className={cn("space-y-3 w-full", className)}>
        {label && <p className="text-[13px] font-normal text-muted-foreground px-1">{label}</p>}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: rows }).map((_, idx) => (
            <div
              key={idx}
              className="border border-border rounded-2xl p-5 bg-card space-y-4 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div className="space-y-2 flex-1 pr-4">
                  <Skeleton className="h-5 w-3/4 rounded-lg" />
                  <Skeleton className="h-3 w-1/2 rounded-md" />
                </div>
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <div className="border-y border-border py-3 flex justify-between items-center gap-3">
                <Skeleton className="h-4 w-24 rounded-md" />
                <Skeleton className="h-5 w-16 rounded-md" />
              </div>
              <div className="flex justify-between items-center pt-1 gap-3">
                <Skeleton className="h-5 w-28 rounded-full" />
                <Skeleton className="h-5 w-20 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === "form") {
    return (
      <div className={cn("space-y-6 max-w-xl w-full", className)}>
        {label && <p className="text-xs font-normal text-muted-foreground">{label}</p>}
        <div className="space-y-6">
          <div className="border-b border-border pb-4 space-y-2">
            <Skeleton className="h-6 w-40 rounded-lg" />
            <Skeleton className="h-4 w-72 rounded-md" />
          </div>
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="flex justify-between items-center py-3 border-b border-border">
                <div className="space-y-2 flex-1 pr-4">
                  <Skeleton className="h-4 w-44 rounded-md" />
                  <Skeleton className="h-3 w-60 rounded-md" />
                </div>
                <Skeleton className="h-6 w-12 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Default Table Skeleton
  return (
    <div className={cn("space-y-2 w-full", className)}>
      {label && <p className="text-xs font-normal text-muted-foreground px-1">{label}</p>}
      <div className="border border-border rounded-2xl bg-card p-5 shadow-xs space-y-4">
        {/* Table Header Row Skeleton */}
        <div className="grid grid-cols-5 gap-4 pb-2 border-b border-border/60">
          {Array.from({ length: cols }).map((_, cIdx) => (
            <Skeleton key={cIdx} className="h-4 bg-muted rounded-full w-24" />
          ))}
        </div>

        {/* Table Data Rows Skeleton */}
        <div className="space-y-3.5 pt-1">
          {Array.from({ length: rows }).map((_, rIdx) => (
            <div key={rIdx} className="grid grid-cols-5 gap-4 items-center">
              {Array.from({ length: cols }).map((_, cIdx) => (
                <Skeleton
                  key={cIdx}
                  className={cn(
                    "h-5 bg-muted rounded-lg w-full",
                    cIdx === 0 && "w-3/4 font-semibold",
                    cIdx === cols - 1 && "w-1/2 justify-self-end"
                  )}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default LoadingState;
