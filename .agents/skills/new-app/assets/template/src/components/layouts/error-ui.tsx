"use client";

import { ArrowLeft, RefreshCcw } from "lucide-react";
import { Button } from "../ui/button";
import { useTransitionRouter } from "next-view-transitions";
import React from "react";

export function ErrorUi({ error }: { error?: Error }) {
  const router = useTransitionRouter();
  const errorMessage = error?.message || "We encountered an issue loading this page.";

  return (
    <div className="w-full h-[calc(100vh-140px)] flex flex-col gap-6 items-center justify-center p-6">
      <p className="text-sm text-destructive font-semibold">Error Occurred</p>
      <h1 className="text-4xl font-bold text-center tracking-tight">Something went wrong</h1>
      <p className="text-center text-muted-foreground max-w-md text-sm">
        {errorMessage} Please refresh or return to previous page.
      </p>
      <div className="flex justify-center items-center gap-3">
        <Button className="gap-2" onClick={() => router.refresh()}>
          <RefreshCcw size={16} /> Refresh
        </Button>
        <Button variant="outline" onClick={() => router.back()} className="gap-2">
          <ArrowLeft size={16} /> Go Back
        </Button>
      </div>
    </div>
  );
}

export default ErrorUi;
