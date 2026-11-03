---
name: add-route
description: Add a new App Router route segment in a nextjs-agent-kit app — page.tsx, nested layout, loading skeleton, error UI, Suspense boundary around URL search params, and navigation link in Sidenav. Use when the user wants to add a new route, screen or page to the application.
---

# Add a route

Run from the app's root. Next.js App Router conventions require specific structure for clean routing.

## 1. Determine Route Path
Determine the folder under `src/app/` (e.g. `src/app/dashboard/records/` or `src/app/dashboard/settings/billing/`).

## 2. Create Route Page (`page.tsx`)
Always wrap content reading query parameters in a `<Suspense>` boundary:

```tsx
"use client";

import React, { Suspense } from "react";
import { useQueryStates } from "nuqs";
import { Spinner } from "@/components/loaders/spinner";

function RecordsContent() {
  const [{ search, batch, limit }, setQueryStates] = useQueryStates({
    search: { parse: (v) => v || "", defaultValue: "" },
    batch: { parse: (v) => Number(v) || 1, defaultValue: 1 },
    limit: { parse: (v) => Number(v) || 10, defaultValue: 10 },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Records</h1>
      {/* Route content */}
    </div>
  );
}

export default function RecordsPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <RecordsContent />
    </Suspense>
  );
}
```

## 3. Colocate Route Components
Colocate route-specific components in `_components/` and table column definitions in `_columns/` alongside `page.tsx`.

## 4. Add Navigation Link
If the route belongs in the main navigation, add an item to `navlinks` or `footerLinks` in `src/components/layouts/sidenav.tsx`.

## 5. Verify
Run:
```sh
npm run typecheck
npm test
```
