"use client";

import { useEffect, useState } from "react";

export default function NetworkStatusProvider() {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);

    if (typeof window === "undefined") return;

    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);

    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  if (online) return null;

  return (
    <div className="fixed top-0 w-full bg-destructive text-destructive-foreground text-center py-2 text-xs font-semibold z-50">
      You are offline. Reconnecting...
    </div>
  );
}
