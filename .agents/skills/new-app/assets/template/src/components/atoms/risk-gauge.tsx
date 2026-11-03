import React from "react";
import { cn } from "@/lib/utils";

interface RiskScoreGaugeProps {
  score?: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function RiskScoreGauge({
  score = 0,
  size = 40,
  strokeWidth = 3,
  className,
}: RiskScoreGaugeProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const validScore = Math.min(Math.max(score, 0), 100);
  const strokeDashoffset = circumference - (validScore / 100) * circumference;

  const getColor = (s: number) => {
    if (s >= 71) {
      return { stroke: "var(--destructive)", text: "text-destructive" };
    }
    if (s >= 41) {
      return { stroke: "var(--warning)", text: "text-amber-600" };
    }
    return { stroke: "var(--primary)", text: "text-primary" };
  };

  const { stroke, text } = getColor(score);

  return (
    <div
      className={cn("relative inline-flex items-center justify-center shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <span className={cn("absolute text-xs font-bold leading-none select-none tracking-tight", text)}>
        {score}
      </span>
    </div>
  );
}

export default RiskScoreGauge;
