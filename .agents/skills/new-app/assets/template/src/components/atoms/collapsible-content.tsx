import React, { useEffect, useRef, useState } from "react";
import Container from "../ui/container";
import { Button } from "../ui/button";
import { ChevronsDown, ChevronsUp } from "lucide-react";
import { cn } from "@/lib/utils";

export function CollapsibleContent({
  title,
  children,
  addon,
  fixedHeight = 200,
  noCollapse,
}: {
  title?: string;
  children: React.ReactNode;
  addon?: React.ReactNode;
  fixedHeight?: number;
  noCollapse?: boolean;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState(0);

  useEffect(() => {
    if (contentRef.current) {
      setContentHeight(contentRef.current.offsetHeight);
    }
  }, [children]);

  const toggleExpansion = () => {
    setCollapsed(!collapsed);
  };

  const expandedHeight = contentHeight + 56;

  return (
    <div className="relative">
      <Container
        style={{
          height: noCollapse
            ? "auto"
            : collapsed
            ? expandedHeight
            : fixedHeight,
        }}
        className={cn("w-full overflow-hidden transition-all duration-300 ease-in-out")}
      >
        <div className="flex justify-between items-center p-4">
          <h2 className="text-foreground font-semibold text-[15px]">{title}</h2>
          {addon}
        </div>
        <div ref={contentRef}>{children}</div>
      </Container>

      {!noCollapse && expandedHeight > fixedHeight && (
        <Button
          size="icon"
          variant="ghost"
          className="absolute -bottom-4 -right-4 border border-border bg-card rounded-xl"
          onClick={toggleExpansion}
        >
          {collapsed ? <ChevronsUp /> : <ChevronsDown />}
        </Button>
      )}
    </div>
  );
}

export default CollapsibleContent;
