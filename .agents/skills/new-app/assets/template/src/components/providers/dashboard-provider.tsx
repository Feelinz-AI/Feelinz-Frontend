"use client";

import { SessionProvider } from "next-auth/react";
import { TooltipProvider } from "../ui/tooltip";
import NetworkStatusProvider from "./network-provider";
import React from "react";

export default function DashboardProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionProvider>
      <TooltipProvider>
        <NetworkStatusProvider />
        {children}
      </TooltipProvider>
    </SessionProvider>
  );
}
