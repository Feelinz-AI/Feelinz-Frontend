---
paths:
  - "src/app/**"
  - "src/features/**"
---

# Architecture & Boundaries

## Server Components vs Client Components
- **Default to Server Components:** Layouts and pages should be Server Components unless they require hooks (`useState`, `useEffect`, `useQueryStates`, `useSession`, TanStack Query hooks) or DOM event listeners.
- **Push `"use client"` down to the leaves:** Keep the page container lightweight; extract interactive widgets (tables, search bars, filter bars, forms, modals) into client components.
- **Pages with nuqs need Suspense:** Any page or component consuming `useQueryStates` or `useSearchParams` must be wrapped in a React `<Suspense fallback={<Spinner />} />` boundary to prevent client-side de-optimization.

## Feature Module Isolation (`src/features/<feature>/`)
Every domain feature lives in `src/features/<feature>/` with these 5 standard files:
1. `index.d.ts`: Domain models, API request/response types, payload models, query params.
2. `schema.ts`: Zod validation schemas for forms. Every form infers its values with `z.infer<typeof schema>`.
3. `query.ts`: Service object (`<feature>QueryService`) executing Axios requests with `handleApiError`.
4. `useQuery.ts`: Query key factory (`<feature>QueryKeys`) and TanStack Query query/mutation hooks.
5. `service.tsx` or `constants.ts`: Helper mappers, icon resolvers, status options.

## Cross-Feature Boundaries
- **Never import internal components across features.** If Feature A needs a UI element or utility from Feature B, promote it to `src/components/` (if UI) or `src/features/shared/` / `src/lib/` (if logic).
- Page routes in `src/app/dashboard/<feature>/` assemble the feature's queries and components.
