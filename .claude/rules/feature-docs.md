---
paths:
  - "src/features/**"
---

# Keep the Feature Doc Current

Every feature domain has a living doc: `docs/features/<feature>.md`.
Update it in the **same change** as the code. Claude Code's hook warns if feature code changed without doc updates.

## Six Standard Headings, in This Order
1. **Purpose:** What the feature is for and the problem it solves.
2. **Entry Screens & Routes:** Pages, layouts, modal entry points, and URL query params.
3. **Endpoints:** Backend API paths and verbs invoked by the feature's query service.
4. **State & Queries:** TanStack Query keys, cache strategies, and whether list data is paginated.
5. **Key Files:** 3–5 core files a newcomer should read first.
6. **Gotchas:** Non-obvious behavior, validation caveats, or backend envelope nuances.

Update only when a section actually becomes inaccurate. Do not churn docs for cosmetic CSS tweaks.
