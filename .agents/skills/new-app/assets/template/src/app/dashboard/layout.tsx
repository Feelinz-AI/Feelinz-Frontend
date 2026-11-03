import Sidenav from "@/components/layouts/sidenav";
import DashboardProvider from "@/components/providers/dashboard-provider";
import React from "react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardProvider>
      <div className="flex h-screen overflow-hidden">
        <Sidenav />
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="container mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </DashboardProvider>
  );
}
