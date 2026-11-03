import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import React from "react";

export function Spinner({
  text,
  size = "sm",
  loaderClassname,
}: {
  text?: string;
  size?: "sm" | "md";
  loaderClassname?: string;
}) {
  return (
    <div className="h-full flex flex-col items-center justify-center p-6">
      {size === "md" ? (
        <div className="animate-spin size-6 border-2 border-primary border-t-transparent rounded-full" />
      ) : (
        <Loader2 className={cn("size-5 animate-spin text-primary", loaderClassname)} />
      )}
      {text && (
        <p className="mt-2 text-xs text-muted-foreground text-center font-medium">
          {text}...
        </p>
      )}
    </div>
  );
}

export default Spinner;
