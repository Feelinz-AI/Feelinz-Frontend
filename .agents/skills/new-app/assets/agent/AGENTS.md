# Next.js Template App — Agent Guide

This Next.js application was bootstrapped from `nextjs-agent-kit` with architecture, layout, design tokens,
and component conventions derived from `records-frontend`. `.kit.json` records the kit commit and toolchain.
Follow these conventions unless a task explicitly specifies otherwise.

## Context Files
Read these before starting any task:
- @context/project-overview.md - Product description, features, environments, copy rules
- @context/ai-interaction.md - Workflow phases, branching, commit rules
- @context/current-feature.md - Currently active feature, open notes, implementation history

Specs live in `context/features/` and `context/fixes/`; research prompts live in `context/research/`.
This file and `.claude/rules/` define coding standards; `context/` files never repeat them.

## Toolchain & Commands
- **Framework:** Next.js (App Router), React 19, TypeScript (strict), Tailwind CSS v4, shadcn/ui.
- **Type Checking:** `npx tsc --noEmit`
- **Linting:** `npm run lint`
- **Development Server:** `npm run dev`
- **Production Build:** `npm run build`
- **Convention Tests:** `npm test` runs convention gates (`test/conventions/conventions.test.ts`).

## Architecture & Boundaries
The codebase separates domains into self-contained feature directories and shared UI primitives:

```
src/
├── app/                  # Next.js App Router (layouts, route groups, pages, API routes)
├── components/
│   ├── atoms/            # Standardized widgets (TableData, LoadingState, ErrorState, EmptyState, PaginationComponent, Fields, StatusBadge)
│   ├── molecules/        # StateContainer, FileUpload, etc.
│   ├── layouts/          # Sidenav, ModalLayout, SideModalLayout, ErrorUi
│   ├── providers/        # QueryProvider, DashboardProvider, NetworkStatusProvider
│   └── ui/               # shadcn/ui primitives styled with design tokens (Container, Button, Dialog, Sheet, etc.)
├── features/<feature>/   # Isolated feature module
│   ├── index.d.ts        # DTOs, API request/response types, payload models, query parameter types
│   ├── schema.ts         # Zod schemas for forms, inferring FormValues types (z.infer)
│   ├── query.ts          # API service object wrapping Axios with handleApiError
│   ├── useQuery.ts       # Query key factories, TanStack Query hooks, mutation hooks
│   └── service.tsx       # Domain helpers, status mappers, presentation utilities
├── hooks/                # Shared React hooks (useDebounce, useUser, useQuery)
├── lib/                  # axios instance, handleApiError, query-client, format utilities, design token utils
├── store/                # Zustand stores with sessionStorage persistence (e.g. layout-store)
└── styles/globals.css    # Tailwind CSS v4 theme, CSS variables, and utility classes
```

### Layer Rules:
- **Server State Currency:** The DTO interface defined in `src/features/<feature>/index.d.ts` is the single source of truth passed between API service, TanStack Query hooks, and page components.
- **Components consume hooks, never raw Axios:** Pages and UI components call custom query hooks from `useQuery.ts`, never raw Axios or fetch directly.
- **Mutations handle cache invalidation:** Every mutation hook in `useQuery.ts` must call `queryClient.invalidateQueries` using the feature's `queryKeys` factory.
- **URL State with nuqs:** Search, pagination (`batch`, `limit`), sorting, viewType, and filter params must sync with the URL using `nuqs` (`useQueryStates`). Pages using `nuqs` must be wrapped in a `<Suspense>` boundary.
- **Strict Boundary Separation:** Never import one feature's internal non-shared components from another feature. If two features share logic or UI, promote it to `src/components/` or `src/features/shared/`.

## UI & Styling Conventions
- **Zero Raw Hex Colors:** Never use raw hex codes (e.g. `text-[#0E7C5B]`) in components. Always use the semantic design tokens defined in `src/styles/globals.css` (`bg-primary`, `text-error`, `bg-warning-bg`, `border-border`, etc.).
- **Card Containers:** Always use `<Container>` (`src/components/ui/container.tsx`) for cards and surface panels.
- **Table Data:** Lists and tables must use `<TableData>` (`src/components/atoms/table-data.tsx`), which supports sorting, pagination, row collapse details, loading skeletons, error states, and empty states.
- **Form Controls:** Use `<InputField>`, `<SearchField>`, `<SelectField>`, `<MultiSelectField>` from `src/components/atoms/fields.tsx`.

## Comments: One Line Only, Default to None
The bar is **zero comments**. A comment earns its place only when an experienced developer would otherwise misunderstand the line.
If needed, comments must be **one line**, stating the *why*, never restating what the code does. Views carry no comments.

## Rules by Path (Read before editing)

| When you edit | Read |
|---|---|
| `src/**/*` | `.claude/rules/comments.md` |
| `src/features/**`, `src/lib/axios.ts`, `src/lib/api.ts` | `.claude/rules/data-layer.md` |
| `src/app/**` | `.claude/rules/architecture.md`, `.claude/rules/navigation-and-url-state.md` |
| `src/components/**`, `src/styles/**` | `.claude/rules/ui-conventions.md` |
| `src/features/*/schema.ts`, forms | `.claude/rules/forms-and-validation.md` |
| `src/features/**` | `.claude/rules/feature-docs.md` |

## Skills & Agents
- **Workflow:** `feature` (load, start, review, test, explain, handoff, complete), `cleanup`, `research`
- **Building:** `add-feature`, `add-route`, `paginate-table`, `add-modal-sheet`
- **Kit Maintenance:** `sync-app`, `update-kit`, `adopt-app`
- **Audit Agents:** `code-scanner`, `refactor-scanner`, `ui-reviewer`
