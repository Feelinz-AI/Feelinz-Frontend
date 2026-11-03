import React, { ReactNode } from "react";
import {
  BadgeCheck,
  TriangleAlert,
  X,
  Clock,
  Ban,
  CircleDot,
  Timer,
  CircleX,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatText } from "@/lib/format";

type StatusConfig = {
  icon: React.ElementType;
  className: string;
  container?: string;
};

const statusEntries: Array<[string[], StatusConfig]> = [
  [
    ["verified", "approved", "active", "resolved", "completed"],
    { icon: BadgeCheck, className: "text-emerald-700", container: "bg-emerald-50" },
  ],
  [
    ["pending", "partial", "draft"],
    { icon: Clock, className: "text-amber-700", container: "bg-amber-50" },
  ],
  [
    ["rejected", "suspended", "failed", "cancelled"],
    { icon: Ban, className: "text-rose-700", container: "bg-rose-50" },
  ],
  [
    ["inactive"],
    { icon: CircleDot, className: "text-muted-foreground", container: "bg-muted" },
  ],
];

const statusMap: Record<string, StatusConfig> = statusEntries.reduce(
  (acc, [keys, config]) => {
    keys.forEach((key) => {
      acc[key] = config;
    });
    return acc;
  },
  {} as Record<string, StatusConfig>
);

const fallback: StatusConfig = {
  icon: CircleDot,
  className: "text-muted-foreground",
  container: "bg-muted",
};

export function StatusComponent({
  status,
  showIcon = true,
  showBg = false,
  containerClassName,
  textClassName,
}: {
  status: string;
  showIcon?: boolean;
  showBg?: boolean;
  containerClassName?: string;
  textClassName?: string;
}) {
  const key = status?.toLowerCase() || "";
  const { icon: Icon, className, container: bg } = statusMap[key] ?? fallback;

  return (
    <div
      className={cn(
        "flex items-center gap-1.5",
        containerClassName,
        showBg ? bg : ""
      )}
    >
      {showIcon && <Icon size={16} className={className} />}
      <span className={cn("font-medium text-[13px] capitalize", className, textClassName)}>
        {formatText(status)}
      </span>
    </div>
  );
}

export default StatusComponent;

export const StatusBadge = ({
  status,
  containerClassName,
  textClassName,
  dot = false,
}: {
  status: string;
  containerClassName?: string;
  textClassName?: string;
  dot?: boolean;
}) => {
  const key = typeof status === "string" ? status.toLowerCase() : "";
  const config = statusMap[key] ?? fallback;

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 w-max shrink-0 text-xs font-medium capitalize",
        config.container,
        containerClassName
      )}
    >
      {dot && (
        <span className={cn("size-1.5 rounded-full mr-1.5 shrink-0 bg-current", config.className)} />
      )}
      <p className={cn("truncate", config.className, textClassName)}>
        {formatText(status) || "Unknown"}
      </p>
    </div>
  );
};
