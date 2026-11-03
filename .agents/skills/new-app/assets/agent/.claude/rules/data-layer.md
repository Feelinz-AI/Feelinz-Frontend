---
paths:
  - "src/features/*/query.ts"
  - "src/features/*/useQuery.ts"
  - "src/lib/axios.ts"
  - "src/lib/api.ts"
---

# Data Layer & TanStack Query

## Pipeline: Endpoint -> Service -> Query Hook -> UI
1. **Endpoint Constants & Base URL:** In the browser, API calls route through the Next.js reverse proxy (`/api/proxy` or rewrites in `next.config.ts`) to avoid CORS. On the server, they target `ENV.NEXT_PUBLIC_API_BASE_URL`.
2. **Error Normalization (`handleApiError`):** Every Axios call inside `query.ts` must be wrapped in `try/catch` and throw an `Error(handleApiError(error))`.
3. **Query Key Factories:** Every feature defines a strict query key factory:
   ```ts
   export const companyQueryKeys = {
     all: ["companies"] as const,
     lists: () => [...companyQueryKeys.all, "list"] as const,
     list: (params: GetCompaniesQueryParams) => [...companyQueryKeys.lists(), params] as const,
     details: () => [...companyQueryKeys.all, "detail"] as const,
     detail: (id: string) => [...companyQueryKeys.details(), id] as const,
   };
   ```
4. **Query Hooks:**
   - Standard `staleTime: 5 * 60 * 1000` (5 minutes).
   - Use `select: (data) => data.data` to extract the unwrapped response payload.
   - Guard parameterized queries with `enabled: !!id`.
5. **Mutation Hooks:**
   - On success: show toast feedback (`showToast("success", res.message)`), and invalidate the matching query keys (`queryClient.invalidateQueries({ queryKey: ... })`).
   - On error: show user-friendly error toast (`showDetailedErrorToast(err.message)`).

## In-Memory Token & Refresh Retry
- In-memory access token storage lives in `src/lib/axios.ts`.
- Requests attach `Authorization: Bearer <token>` via interceptor.
- 401 responses trigger a single refresh queue with automatic retry. Never hand-roll auth headers in feature files.
