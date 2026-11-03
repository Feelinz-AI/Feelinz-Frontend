"use client";

import React from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Collapse } from "react-collapse";
import { Button } from "../ui/button";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "../ui/skeleton";
import { LoadingStateProps } from "./loading-state";
import ErrorState, { ErrorStateProps } from "./error-state";
import EmptyState, { EmptyStateProps } from "./empty-state";

export interface DataTableProps<TData> {
  columns: ColumnDef<TData>[];
  data: TData[];
  renderRowDetails?: (data: TData) => React.ReactNode;
  expandable?: boolean;
  expandOnRowClick?: boolean;
  accordion?: boolean;
  tableRowClassName?: string;
  tableBodyClassName?: string;
  className?: string;
  tableHeadClass?: string;
  rowDetailsClassName?: string;
  tableCellClassName?: string;
  showHeader?: boolean;
  onRowClick?: (data: TData) => void;

  // State container integration props
  isLoading?: boolean;
  isError?: boolean;
  isEmpty?: boolean;
  loadingRows?: number;
  rowStateClassName?: string;
  loadingProps?: LoadingStateProps;
  errorProps?: ErrorStateProps;
  emptyProps?: EmptyStateProps;
}

export function TableData<TData>({
  columns,
  data,
  renderRowDetails,
  expandable = false,
  expandOnRowClick = true,
  accordion = false,
  showHeader = true,
  className,
  tableHeadClass,
  tableRowClassName,
  tableBodyClassName,
  rowDetailsClassName,
  tableCellClassName,
  onRowClick,

  isLoading,
  isError,
  isEmpty,
  loadingRows,
  rowStateClassName,
  loadingProps,
  errorProps,
  emptyProps,
}: DataTableProps<TData>) {
  const table = useReactTable({
    data: data || [],
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const [openRows, setOpenRows] = React.useState<string[]>([]);

  const toggleRow = (rowId: string) => {
    setOpenRows((prev) => {
      const isOpen = prev.includes(rowId);
      if (accordion) {
        return isOpen ? [] : [rowId];
      }
      return isOpen ? prev.filter((id) => id !== rowId) : [...prev, rowId];
    });
  };

  const colSpan = columns.length + (expandable ? 1 : 0);

  return (
    <Table
      className={cn(
        expandable && "border-separate border-spacing-y-0",
        className
      )}
    >
      {showHeader && (
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow
              key={headerGroup.id}
              className="bg-muted/50 hover:bg-muted/50 border-none mb-2 rounded-lg"
            >
              {expandable && (
                <TableHead
                  className={cn(
                    "w-6 min-w-6 max-w-6 px-4 text-center font-semibold text-sm first-of-type:rounded-l-lg",
                    tableHeadClass
                  )}
                />
              )}
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  className={cn(
                    "font-semibold text-foreground text-sm",
                    tableHeadClass
                  )}
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
      )}

      <TableBody
        className={cn(
          "px-4",
          tableBodyClassName,
          expandable && "[&_tr:nth-last-child(2)]:border-b-0"
        )}
      >
        {isLoading ? (
          Array.from({ length: loadingRows || loadingProps?.rows || 5 }).map(
            (_, rIdx) => (
              <TableRow
                key={rIdx}
                className={cn("border-none hover:bg-transparent", tableRowClassName)}
              >
                {expandable && (
                  <TableCell className="w-6 min-w-6 max-w-6 px-4 py-3.5 text-center">
                    <Skeleton className="size-4 rounded-md mx-auto" />
                  </TableCell>
                )}
                {columns.map((col, cIdx) => (
                  <TableCell key={cIdx} className={cn("py-3.5 px-4", tableCellClassName)}>
                    <Skeleton
                      className={cn(
                        "h-4 bg-muted rounded-md",
                        cIdx === 0 && "w-3/4 max-w-[200px]",
                        cIdx > 0 && "w-16"
                      )}
                    />
                  </TableCell>
                ))}
              </TableRow>
            )
          )
        ) : isError ? (
          <TableRow className="border-none hover:bg-transparent">
            <TableCell
              colSpan={colSpan}
              className={cn("py-12 border-none text-center", rowStateClassName)}
            >
              <ErrorState {...errorProps} />
            </TableCell>
          </TableRow>
        ) : isEmpty || !table.getRowModel().rows?.length ? (
          <TableRow className="border-none hover:bg-transparent">
            <TableCell
              colSpan={colSpan}
              className={cn("py-12 border-none text-center", rowStateClassName)}
            >
              {emptyProps ? (
                <EmptyState {...emptyProps} />
              ) : (
                <p className="text-muted-foreground text-sm">No results found.</p>
              )}
            </TableCell>
          </TableRow>
        ) : (
          table.getRowModel().rows.map((row) => {
            const isRowOpen = openRows.includes(row.id);
            return (
              <React.Fragment key={row.id}>
                <TableRow
                  data-state={row.getIsSelected() && "selected"}
                  className={cn(
                    tableRowClassName,
                    (expandable || expandOnRowClick || Boolean(onRowClick)) &&
                      "cursor-pointer select-none transition-colors",
                    isRowOpen && expandable && "bg-muted/50 hover:bg-muted/50 border-0"
                  )}
                  onClick={(e) => {
                    const target = e.target as HTMLElement;
                    if (
                      target.closest("button") ||
                      target.closest("a") ||
                      target.closest("input") ||
                      target.closest("select") ||
                      target.closest("textarea") ||
                      target.closest("[data-slot='dropdown-menu-trigger']") ||
                      target.closest("[role='menuitem']")
                    ) {
                      return;
                    }
                    if (expandable && expandOnRowClick) {
                      toggleRow(row.id);
                    }
                    onRowClick?.(row.original);
                  }}
                >
                  {expandable && (
                    <TableCell className="w-6 min-w-6 max-w-6 text-center py-2 rounded-tl-lg">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 hover:bg-muted/80 rounded-lg p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleRow(row.id);
                        }}
                      >
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 text-muted-foreground transition-transform duration-200",
                            isRowOpen && "rotate-180 text-primary"
                          )}
                        />
                      </Button>
                    </TableCell>
                  )}
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cn(
                        "first:rounded-l-lg last:rounded-r-lg",
                        tableCellClassName,
                        expandable && "py-2.5"
                      )}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
                {renderRowDetails && (
                  <TableRow className="border-none hover:bg-transparent bg-transparent">
                    <TableCell colSpan={colSpan} className="p-0 border-none">
                      <Collapse isOpened={isRowOpen}>
                        <div
                          className={cn(
                            "border-t border-border bg-muted/30 p-4 rounded-b-lg",
                            rowDetailsClassName
                          )}
                        >
                          {renderRowDetails(row.original)}
                        </div>
                      </Collapse>
                    </TableCell>
                  </TableRow>
                )}
              </React.Fragment>
            );
          })
        )}
      </TableBody>
    </Table>
  );
}

TableData.displayName = "TableData";

export default TableData;
