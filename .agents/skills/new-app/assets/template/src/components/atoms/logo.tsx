import React from "react";

export function AppLogoIcon({ width = 24, height = 24 }: { width?: number; height?: number }) {
  return (
    <div
      style={{ width, height }}
      className="bg-primary text-primary-foreground rounded-lg flex items-center justify-center font-bold text-xs"
    >
      N
    </div>
  );
}

export function AppLogo() {
  return (
    <div className="flex items-center gap-2">
      <AppLogoIcon width={24} height={24} />
      <span className="font-semibold text-foreground text-sm tracking-tight">NextApp</span>
    </div>
  );
}
