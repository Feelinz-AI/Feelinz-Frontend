import React from "react";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { SelectField } from "./fields";
import { cn } from "@/lib/utils";

function getPageRange(current: number, total: number): (number | "...")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: (number | "...")[] = [];
  const showLeftEllipsis = current > 4;
  const showRightEllipsis = current < total - 3;

  pages.push(1);

  if (showLeftEllipsis) {
    pages.push("...");
  }

  const start = showLeftEllipsis ? Math.max(2, current - 1) : 2;
  const end = showRightEllipsis ? Math.min(total - 1, current + 1) : total - 1;

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (showRightEllipsis) {
    pages.push("...");
  }

  pages.push(total);
  return pages;
}

export function PaginationComponent({
  totalLength,
  batch,
  setBatch,
  limit,
  setLimit,
}: {
  totalLength: number;
  batch: number;
  setBatch: React.Dispatch<React.SetStateAction<number>> | ((b: number) => void);
  limit: number;
  setLimit: React.Dispatch<React.SetStateAction<number>> | ((l: number) => void);
}) {
  const totalPages = Math.max(1, Math.ceil(totalLength / limit));
  const startItem = totalLength === 0 ? 0 : (batch - 1) * limit + 1;
  const endItem = Math.min(batch * limit, totalLength);
  const pages = getPageRange(batch, totalPages);

  return (
    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 py-3">
      <div className="flex items-center gap-2 shrink-0">
        <SelectField
          value={limit.toString()}
          onValueChange={(value) => setLimit(Number(value))}
          options={[
            { label: "10", value: "10" },
            { label: "25", value: "25" },
            { label: "50", value: "50" },
          ]}
          contentClassName="min-w-20"
        />
        <p className="text-muted-foreground font-normal text-sm">rows per page</p>
      </div>
      <div className="flex items-center gap-2">
        <p className="text-muted-foreground font-normal text-sm shrink-0">
          {startItem} - {endItem} of {totalLength}
        </p>

        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                text=""
                className={cn(
                  "rounded-lg",
                  batch <= 1 && "pointer-events-none opacity-50 cursor-not-allowed"
                )}
                onClick={(e) => {
                  e.preventDefault();
                  if (batch > 1) {
                    setBatch(batch - 1);
                  }
                }}
                aria-disabled={batch <= 1}
              />
            </PaginationItem>
            {pages.map((page, index) => {
              if (page === "...") {
                return (
                  <PaginationItem key={index}>
                    <PaginationEllipsis />
                  </PaginationItem>
                );
              }
              return (
                <PaginationItem key={index}>
                  <PaginationLink
                    className={cn(
                      "rounded-lg",
                      batch === page &&
                        "border-primary/20 bg-primary/10 hover:bg-primary/20 text-primary font-semibold"
                    )}
                    href="#"
                    isActive={batch === page}
                    onClick={(e) => {
                      e.preventDefault();
                      setBatch(page);
                    }}
                  >
                    {page}
                  </PaginationLink>
                </PaginationItem>
              );
            })}

            <PaginationItem>
              <PaginationNext
                href="#"
                text=""
                className={cn(
                  "rounded-lg",
                  batch >= totalPages && "pointer-events-none opacity-50 cursor-not-allowed"
                )}
                onClick={(e) => {
                  e.preventDefault();
                  if (batch < totalPages) {
                    setBatch(batch + 1);
                  }
                }}
                aria-disabled={batch >= totalPages}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}

export default PaginationComponent;
