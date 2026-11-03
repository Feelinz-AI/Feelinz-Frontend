---
name: paginate-table
description: Add server-side pagination to a Next.js table view using TableData, PaginationComponent, nuqs URL state (batch, limit), and TanStack Query. Use when a table or list screen fetches paginated endpoints and needs rows-per-page controls and numbered page ranges.
---

# Paginate a table

Connect a paginated API endpoint to `TableData` and `PaginationComponent`.

## 1. Verify Endpoint Query Params
Ensure the query accepts `batch` (or `page`) and `limit`, and returns `total` (or `totalLength`).

## 2. Bind URL State with `nuqs`
In the route component, declare `batch` and `limit` in `useQueryStates`:

```tsx
const [{ batch, limit }, setQueryStates] = useQueryStates({
  batch: { parse: (v) => Number(v) || 1, defaultValue: 1 },
  limit: { parse: (v) => Number(v) || 10, defaultValue: 10 },
});
```

## 3. Query Hook Call
Pass `batch` and `limit` into the query hook:

```tsx
const { data, isLoading, isError } = useGetItemsListQuery({ batch, limit });
```

## 4. Render Table and Pagination
In the list view component:

```tsx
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
      setBatch={(b) => setQueryStates({ batch: b })}
      limit={limit}
      setLimit={(l) => setQueryStates({ limit: l, batch: 1 })}
    />
  )}
</Container>
```

## 5. Verify
Test navigating between pages and changing the limit. Run `npm run typecheck && npm test`.
