---
name: add-feature
description: Scaffold a complete new feature module in a nextjs-agent-kit app — domain types (index.d.ts), Zod validation schemas (schema.ts), Axios API methods (query.ts), TanStack Query hooks with key factory (useQuery.ts), helpers (service.tsx), and docs/features/<name>.md. Use when the user wants to add, create or scaffold a new feature or domain module.
---

# Add a feature

Run from the app's root. Follow these steps in order to add a clean feature module.

## 1. Confirm name and domain
Choose a kebab-case feature name (e.g. `audit-logs`, `billing`, `user-management`).
Target folder is `src/features/<feature>/`.

## 2. Define Types (`index.d.ts`)
Declare all entities, query parameter interfaces, and API payload/response shapes:

```ts
export interface Entity {
  id: string;
  name: string;
  status: string;
  createdAt: string;
}

export interface GetEntitiesQueryParams {
  search?: string;
  sort?: string;
  batch?: number;
  limit?: number;
}

export interface EntitiesListResponse {
  data: Entity[];
  total: number;
}
```

## 3. Define Schemas (`schema.ts`)
Create Zod schemas for all form mutations and infer types:

```ts
import { z } from "zod";

export const createEntitySchema = z.object({
  name: z.string().min(1, "Name is required"),
});

export type CreateEntityFormValues = z.infer<typeof createEntitySchema>;
```

## 4. Define API Client (`query.ts`)
Export an object service with typed async methods using the central Axios client:

```ts
import { buildQueryString, handleApiError } from "@/lib/api";
import API from "@/lib/axios";

export const entityQueryService = {
  getEntitiesList: async (params = {}) => {
    try {
      const { data } = await API.get("/entities", { params: buildQueryString(params, "object") });
      return data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
};
```

## 5. Define Query Hooks (`useQuery.ts`)
Build structured query key factories and TanStack Query hooks:

```ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { showToast, showDetailedErrorToast } from "@/lib/utils";

export const entityQueryKeys = {
  all: ["entities"] as const,
  lists: () => [...entityQueryKeys.all, "list"] as const,
  list: (params: any) => [...entityQueryKeys.lists(), params] as const,
};

export function useGetEntitiesListQuery(params = {}) {
  return useQuery({
    queryKey: entityQueryKeys.list(params),
    queryFn: () => entityQueryService.getEntitiesList(params),
  });
}
```

## 6. Document Feature
Create `docs/features/<feature>.md` documenting the feature files, endpoints, views, and state.

## 7. Verify
Run the project gate:
```sh
npm run typecheck
npm test
```
