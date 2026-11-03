---
name: cleanup
description: Audit and clean a nextjs-agent-kit app — flags hardcoded hex colors, missing Suspense boundaries around URL search params, missing query key factories, dead code, and stale feature documentation. Use when cleaning up, preparing a PR, or resolving tech debt.
---

# Cleanup

Run from the app's root. Inspect the repository for common anti-patterns and clean them.

## 1. Scan for Hardcoded Hex Colors
Hex codes are forbidden in component files. Search for hex colors in `src/app` and `src/components`:
```sh
grep -rEn '#[0-9a-fA-F]{3,8}' src/app src/components --exclude='*.css' || true
```
Replace any raw hex colors with semantic tokens from Tailwind CSS v4 (`bg-card`, `text-primary`, `border-border`, `text-muted-foreground`, etc.).

## 2. Check Suspense Boundaries
Every page reading URL query params via `nuqs` or `next/navigation` must be wrapped in a `<Suspense>` boundary to prevent CSR bailout:
```sh
grep -rEl 'useQueryStates|useSearchParams' src/app || true
```
Verify each matching file exports a wrapper `<Suspense fallback={<Spinner />}>` component.

## 3. Check Query Key Factories
Ensure every feature under `src/features/` defines structured query key factories rather than ad-hoc string keys:
```sh
grep -rEl 'useQuery\(' src/features/ || true
```

## 4. Run Verification Suite
```sh
npm run typecheck
npm test
npm run lint
```
