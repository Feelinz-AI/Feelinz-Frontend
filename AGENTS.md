# Feelinz — Agent Guide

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
- **Framework:** React 18 (Vite SPA adopting nextjs-agent-kit conventions), TypeScript (strict), Tailwind CSS, shadcn/ui.
- **Type Checking:** `npm run typecheck`
- **Linting:** `npm run lint`
- **Development Server:** `npm run dev`
- **Production Build:** `npm run build`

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

## Core Product Invariants & Domain Rules
These rules represent non-negotiable product specifications derived from `FEELINZ_PRODUCT_CONTEXT.md`:
- **Age Restriction:** Adults aged **21 and over** only.
- **Serendipitous Seven:** Daily discovery of 7 curated people. Total discovery window is **30 seconds**. Available once every **24 hours** after previous session ends (sessions do not bank). Initial presentation shows **photo and occupation only** (never name, age, exact location, faith, or full profile). No swipe-left mechanic.
- **Cute (Private Interest):** Both men and women can Cute any number of profiles during discovery. **Cute is strictly private**: it never sends a notification, never creates a match/chat, and consumes 0 conversation slots.
- **Ask Her Name & Hellos:**
  - Man initiates with 1 **Ask Her Name** per session (requires free slot). Immediately reveals her first name, opens a thread consuming **1 of his 2 slots**, and allows 1 opening message ("Hello").
  - Woman receives request in Notifications showing his first name, approved photo, occupation, and Views. His opening message stays hidden. Unaccepted requests consume **0 slots** for her.
  - When the woman chooses Chat, it consumes **1 of her 2 slots**, reveals his opening message, and unlocks her connected profile to him. Silent dismissal if ignored.
- **Two-Slot Active Conversation Limit:** Users can have at most **2 active conversations**. If a woman with 2 active chats accepts another, she is warned; continuing automatically closes her oldest active conversation.
- **Fixed Conversation Expiry (47:59:59):** Requests and conversations expire exactly **47 hours, 59 minutes, 59 seconds** from the opening of the originating Serendipitous Seven session. Messages or acceptance **never** reset or extend the timer. Expired chats cannot be reopened or reconnected.
- **Progressive Profile Disclosure:** Connected profiles show only name, photo, occupation, and Views. Long bios and photo galleries are intentionally avoided.
- **Explore & Views Privacy:** Views displays public Like/Dislike reactions to Explore posts (individual reactions can be hidden). **Bookmarks are strictly private and must never appear in Views.**
- **Verification & Pricing:** Free core experience with a **one-time ₦1,000 lifetime verification fee** (no recurring subscription). Mandatory before discovery participation. Changing profile photo or declared gender resets status to pending review.
- **Take a Break:** Pauses discovery appearance while retaining Explore access. Not account deletion.
- **Blocked Profiles:** A blocked person must never reappear in discovery to the user who blocked them.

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
