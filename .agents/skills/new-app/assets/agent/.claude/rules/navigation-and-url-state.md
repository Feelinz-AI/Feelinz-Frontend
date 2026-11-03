---
paths:
  - "src/app/**/page.tsx"
  - "src/app/**/layout.tsx"
  - "src/components/layouts/sidenav.tsx"
  - "src/components/atoms/breadcrumb-component.tsx"
---

# Navigation & URL State

## URL State with `nuqs`
Filter, sort, search, pagination, and view type states must live in the URL so links are shareable
and back/forward navigation works seamlessly.

Use `useQueryStates` from `nuqs`:
```ts
const [{ search, sort, batch, limit, viewType }, setQueryStates] = useQueryStates({
  search: { parse: (v) => v || "", defaultValue: "" },
  sort: { parse: (v) => v || "", defaultValue: "" },
  batch: { parse: (v) => v || "1", defaultValue: "1" },
  limit: { parse: (v) => v || "25", defaultValue: "25" },
  viewType: { parse: (v) => (v === "grid" ? "grid" : "list"), defaultValue: "list" },
});
```

- When search or filters change, always reset pagination to page 1 (`batch: "1"`).
- Pass `{ shallow: true, scroll: false }` to avoid unwanted window jumps.
- Debounce search input keystrokes using `useDebounce(search, 500)` before passing to TanStack Query.
- Wrap the page component in a `<Suspense>` boundary.

## Smooth Transitions
- Use `<Link>` from `next-view-transitions` for internal route navigation to ensure fluid page shifts.
- Keep sidebar link active indicator synced with `usePathname()`.
