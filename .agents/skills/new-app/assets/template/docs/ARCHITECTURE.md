# Architecture & Design System

Next.js App Router application built on enterprise patterns from `nextjs-agent-kit`.

## Core Technologies
- **Framework**: Next.js 16 (App Router) with React 19.
- **Styling**: Tailwind CSS v4 design tokens with theme variables.
- **Data Layer**: TanStack Query v5 + Axios client with in-memory auth token management and 401 refresh queue retry.
- **State Management**: URL state via `nuqs` and persistent client state via `zustand`.
- **Validation**: Zod with `react-hook-form`.
- **UI Components**: Radix UI primitives with accessible wrappers (`TableData`, `StateContainer`, `ModalLayout`, `SideModalLayout`, `PaginationComponent`, `fields.tsx`).

## Directory Layout
- `src/app/`: Next.js App Router route segments and nested layouts.
- `src/features/<feature>/`: Domain logic (types in `index.d.ts`, schemas in `schema.ts`, API service in `query.ts`, query hooks in `useQuery.ts`).
- `src/components/atoms/`: Pure display primitives (`table-data.tsx`, `loading-state.tsx`, `error-state.tsx`, `empty-state.tsx`, `fields.tsx`, etc.).
- `src/components/molecules/`: Composed components (`state-container.tsx`, `file-upload.tsx`).
- `src/components/layouts/`: Shell components (`sidenav.tsx`, `modal-layout.tsx`, `side-modal-layout.tsx`, `error-ui.tsx`).
- `src/components/ui/`: Underlying accessible component library (Radix primitives).
- `src/lib/`: Axios client, query client, formatters, environment parser, utilities.

## Conventions
1. **Zero Raw Hex Colors**: Components must strictly use Tailwind semantic classes (`bg-primary`, `text-muted-foreground`, etc.).
2. **Query Key Factories**: All query keys must be organized via structured factory objects.
3. **URL-driven State**: Search, filters, sort, view mode, and pagination must be bound to URL parameters via `nuqs`.
4. **Suspense Boundaries**: Every page reading query params must be wrapped in a `<Suspense>` boundary.
