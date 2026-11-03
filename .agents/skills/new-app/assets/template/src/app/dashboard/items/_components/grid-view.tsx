"use client";

import React from "react";
import Container from "@/components/ui/container";
import StateContainer from "@/components/molecules/state-container";
import PaginationComponent from "@/components/atoms/pagination-component";
import { StatusBadge } from "@/components/atoms/status-component";
import { formatPrice, formatDate } from "@/lib/format";
import { Item, ItemsListResponse } from "@/features/items/index.d";
import { Boxes } from "lucide-react";

interface GridViewProps {
  data?: ItemsListResponse;
  isLoading: boolean;
  isError: boolean;
  batch: number;
  setBatch: (b: number) => void;
  limit: number;
  setLimit: (l: number) => void;
}

export function GridView({
  data,
  isLoading,
  isError,
  batch,
  setBatch,
  limit,
  setLimit,
}: GridViewProps) {
  return (
    <div className="space-y-4">
      <StateContainer
        isLoading={isLoading}
        isError={isError}
        isEmpty={!isLoading && !isError && (!data?.data || data.data.length === 0)}
        loadingProps={{ variant: "grid", rows: 6 }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.data?.map((item: Item) => (
            <Container key={item.id} className="p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                    <Boxes size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground text-sm">{item.name}</h3>
                    <p className="text-xs text-muted-foreground capitalize">{item.category}</p>
                  </div>
                </div>
                <StatusBadge status={item.status} />
              </div>

              <div className="border-t border-border pt-3 flex items-center justify-between text-xs">
                <span className="font-bold text-foreground text-sm">{formatPrice(item.price)}</span>
                <span className="text-muted-foreground">{formatDate(item.createdAt)}</span>
              </div>
            </Container>
          ))}
        </div>
      </StateContainer>

      {Boolean(data?.total) && (
        <PaginationComponent
          totalLength={data?.total || 0}
          batch={batch}
          setBatch={setBatch}
          limit={limit}
          setLimit={setLimit}
        />
      )}
    </div>
  );
}

export default GridView;
