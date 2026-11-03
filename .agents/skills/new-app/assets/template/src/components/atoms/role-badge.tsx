import { cn } from "@/lib/utils";
import React from "react";

export function RoleBadge({ role }: { role: string }) {
  const formattedRole = role.toLowerCase().replace("-", " ");
  return (
    <span
      className={cn(
        "h-7 rounded-full px-2.5 font-medium text-xs flex items-center capitalize",
        formattedRole === "admin"
          ? "bg-purple-50 text-purple-700"
          : formattedRole === "manager"
          ? "bg-sky-50 text-sky-700"
          : "bg-emerald-50 text-primary"
      )}
    >
      {formattedRole}
    </span>
  );
}

export default RoleBadge;
