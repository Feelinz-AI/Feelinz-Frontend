"use client";

import React, { useState, useRef, useEffect, useLayoutEffect } from "react";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";

const clampMap = {
  2: "line-clamp-2",
  3: "line-clamp-3",
  4: "line-clamp-4",
  5: "line-clamp-5",
  6: "line-clamp-6",
} as const;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface ReadMoreFieldProps {
  paragraph: React.ReactNode;
  clampLines?: keyof typeof clampMap;
  className?: string;
  buttonClassName?: string;
}

export function ReadMoreField({
  paragraph,
  clampLines = 3,
  className,
  buttonClassName,
}: ReadMoreFieldProps) {
  const [expanded, setExpanded] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setExpanded(false);
  }, [paragraph]);

  useIsomorphicLayoutEffect(() => {
    const el = textRef.current;
    if (!el) return;

    const checkOverflow = () => {
      if (!expanded) {
        const hasOverflow = el.scrollHeight - el.clientHeight > 1;
        setIsOverflowing(hasOverflow);
      }
    };

    checkOverflow();

    if (typeof ResizeObserver !== "undefined") {
      const resizeObserver = new ResizeObserver(() => {
        checkOverflow();
      });
      resizeObserver.observe(el);

      return () => {
        resizeObserver.disconnect();
      };
    }
  }, [paragraph, clampLines, expanded]);

  return (
    <div className={className}>
      <div ref={textRef} className={!expanded ? clampMap[clampLines] : undefined}>
        {paragraph}
      </div>
      {isOverflowing && (
        <Button
          variant="link"
          className={cn("px-0 h-auto font-medium text-xs", buttonClassName)}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "See less" : "Read more"}
        </Button>
      )}
    </div>
  );
}

export default ReadMoreField;
