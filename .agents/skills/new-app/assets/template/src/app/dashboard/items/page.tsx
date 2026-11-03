"use client";

import React, { Suspense, useState } from "react";
import { useQueryStates } from "nuqs";
import { SearchField, SelectField } from "@/components/atoms/fields";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/loaders/spinner";
import { useDebounce } from "@/hooks/useDebounce";
import { useGetItemsListQuery, useDeleteItemMutation } from "@/features/items/useQuery";
import ListView from "./_components/list-view";
import GridView from "./_components/grid-view";
import ItemFormModal from "./_components/item-form-modal";
import { Grid, List, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

function ItemsContent() {
  const [modalOpen, setModalOpen] = useState(false);

  const [{ view, search, sort, batch, limit }, setQueryStates] = useQueryStates({
    view: {
      parse: (v) => (v === "grid" ? "grid" : "list"),
      defaultValue: "list",
    },
    search: {
      parse: (v) => v || "",
      defaultValue: "",
    },
    sort: {
      parse: (v) => v || "NEWEST",
      defaultValue: "NEWEST",
    },
    batch: {
      parse: (v) => Number(v) || 1,
      defaultValue: 1,
    },
    limit: {
      parse: (v) => Number(v) || 10,
      defaultValue: 10,
    },
  });

  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading, isError } = useGetItemsListQuery({
    search: debouncedSearch,
    sort,
    batch,
    limit,
  });

  const deleteMutation = useDeleteItemMutation();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Items</h1>
          <p className="text-sm text-muted-foreground">Manage your catalog items and inventory</p>
        </div>

        <Button onClick={() => setModalOpen(true)} className="gap-2">
          <Plus size={16} /> Add Item
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="w-full sm:w-72">
          <SearchField
            placeholder="Search items..."
            value={search}
            onChange={(e) => setQueryStates({ search: e.target.value, batch: 1 })}
          />
        </div>

        <div className="flex items-center gap-2">
          <SelectField
            value={sort}
            onValueChange={(val) => setQueryStates({ sort: val, batch: 1 })}
            options={[
              { label: "Newest", value: "NEWEST" },
              { label: "Oldest", value: "OLDEST" },
              { label: "Price High to Low", value: "PRICE_DESC" },
              { label: "Price Low to High", value: "PRICE_ASC" },
            ]}
            className="w-44"
          />

          <div className="flex items-center border border-border rounded-xl bg-card p-1">
            <button
              onClick={() => setQueryStates({ view: "list" })}
              className={cn(
                "p-1.5 rounded-lg text-muted-foreground transition-colors",
                view === "list" && "bg-muted text-foreground"
              )}
            >
              <List size={16} />
            </button>
            <button
              onClick={() => setQueryStates({ view: "grid" })}
              className={cn(
                "p-1.5 rounded-lg text-muted-foreground transition-colors",
                view === "grid" && "bg-muted text-foreground"
              )}
            >
              <Grid size={16} />
            </button>
          </div>
        </div>
      </div>

      {view === "list" ? (
        <ListView
          data={data}
          isLoading={isLoading}
          isError={isError}
          batch={batch}
          setBatch={(b) => setQueryStates({ batch: b })}
          limit={limit}
          setLimit={(l) => setQueryStates({ limit: l, batch: 1 })}
          onDelete={(id) => deleteMutation.mutate(id)}
        />
      ) : (
        <GridView
          data={data}
          isLoading={isLoading}
          isError={isError}
          batch={batch}
          setBatch={(b) => setQueryStates({ batch: b })}
          limit={limit}
          setLimit={(l) => setQueryStates({ limit: l, batch: 1 })}
        />
      )}

      <ItemFormModal open={modalOpen} onOpenChange={setModalOpen} />
    </div>
  );
}

export default function ItemsPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <ItemsContent />
    </Suspense>
  );
}
