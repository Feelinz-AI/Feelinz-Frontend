import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ViewTransitions } from "next-view-transitions";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { Toaster } from "sonner";
import QueryProvider from "@/components/providers/query-provider";
import "../styles/globals.css";
import React from "react";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Next.js Template App",
  description: "Next.js enterprise frontend application powered by nextjs-agent-kit",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ViewTransitions>
      <html lang="en" className={`${inter.variable} antialiased`} suppressHydrationWarning>
        <body className="min-h-screen bg-background font-sans text-foreground">
          <QueryProvider>
            <NuqsAdapter>{children}</NuqsAdapter>
          </QueryProvider>
          <Toaster position="top-center" richColors closeButton />
        </body>
      </html>
    </ViewTransitions>
  );
}
