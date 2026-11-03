"use client";

import React from "react";
import TableData from "@/components/atoms/table-data";
import PaginationComponent from "@/components/atoms/pagination-component";
import StateContainer from "@/components/molecules/state-container";
import Container from "@/components/ui/container";
import { Item, ItemsListResponse } from "@/features/items/index.d";
import { getItemColumns } from "../_columns/item-columns";

interface ListViewProps {
  data?: ItemsListResponse;
  isLoading: boolean;
  isError: boolean;
  batch: number;
  setBatch: (b: number) => void;
  limit: number;
  setLimit: (l: number) => void;
  onDelete?: (id: string) => void;
}

export function ListView({
  data,
  isLoading,
  isError,
  batch,
  setBatch,
  limit,
  setLimit,
  onDelete,
}: ListViewProps) {
  const columns = React.useMemo(() => getItemColumns({ onDelete }), [onDelete]);

  return (
    <Container className="p-4 space-y-4">
      <StateContainer
        isLoading={isLoading}
        isError={isError}
        isEmpty={!isLoading && !isError && (!data?.data || data.data.length === 0)}
      >
        <TableData
          columns={columns}
          data={data?.data || []}
          isLoading={isLoading}
          isError={isError}
        />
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
    </Container>
  );
}

export default ListView;
