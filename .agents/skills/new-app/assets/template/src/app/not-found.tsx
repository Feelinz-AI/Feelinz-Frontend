import { Button } from "@/components/ui/button";
import { Link } from "next-view-transitions";
import React from "react";

export default function NotFound() {
  return (
    <div className="h-screen w-full flex flex-col items-center justify-center gap-4 text-center p-6">
      <h1 className="text-6xl font-bold tracking-tight text-foreground">404</h1>
      <h2 className="text-2xl font-semibold">Page Not Found</h2>
      <p className="text-muted-foreground max-w-sm text-sm">
        The page you are looking for does not exist or has been moved.
      </p>
      <Button asChild className="mt-2">
        <Link href="/dashboard">Return to Dashboard</Link>
      </Button>
    </div>
  );
}
