# Items Feature

Catalog and item management reference implementation.

## Files
- `src/features/items/index.d.ts`: Types and API payloads.
- `src/features/items/schema.ts`: Zod validation schemas for item forms.
- `src/features/items/query.ts`: Async API client methods.
- `src/features/items/useQuery.ts`: TanStack Query hooks and key factory (`itemQueryKeys`).
- `src/features/items/service.tsx`: Helper functions and badge styling mappings.

## Views
- `src/app/dashboard/items/page.tsx`: Main page orchestrating nuqs, Suspense, search, sort, and view toggle.
- `src/app/dashboard/items/_components/list-view.tsx`: Table layout with `TableData` and `StateContainer`.
- `src/app/dashboard/items/_components/grid-view.tsx`: Card grid layout with `StateContainer`.
- `src/app/dashboard/items/_components/item-form-modal.tsx`: Modal form for creating items with Zod validation.
